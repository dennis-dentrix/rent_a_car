-- A rental company's team (owner, 4 December 2026). The first person linked to a company owns it. The owner invites
-- members by email and switches their access off and on; a member does everything else, but cannot sign the agreement
-- wording or change the company's legal details. See docs/company-team-plan.md.

insert into settings (key, value) values ('company_team_limit', '10') on conflict (key) do nothing;

-- Not `owner_id`: older functions already use that name for their own variables beside this table.
alter table operators add column owner_user_id uuid references profiles (id) on delete set null;

update operators o set owner_user_id =
  (select p.id from profiles p where p.operator_id = o.id order by p.created_at, p.id limit 1);

create function set_company_owner() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update operators set owner_user_id = new.id where id = new.operator_id and owner_user_id is null;
  return new;
end;
$$;

create trigger profiles_company_owner after update of operator_id on profiles
  for each row when (new.operator_id is not null) execute function set_company_owner();

create function is_company_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from operators where id = (select auth_operator_id()) and owner_user_id = (select auth.uid()))
$$;

create function check_company_legal_change() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  if current_user = 'authenticated' and not (select is_company_owner()) and not (select is_admin()) then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger operators_owner_only before update on operators for each row
  when ((old.business_name, old.registration_number, old.kra_pin)
    is distinct from (new.business_name, new.registration_number, new.kra_pin))
  execute function check_company_legal_change();

alter policy operator_signatures_give on operator_signatures
  with check (operates(operator_id) and signer_id = (select auth.uid()) and (select is_company_owner()));

-- The caller's team, with who has not accepted their invitation. Acceptance is recorded by Supabase Auth, which the
-- app cannot read.
create function company_team()
returns table (
  id uuid, full_name text, email text, deleted_at timestamptz, is_owner boolean, is_invite_pending boolean
)
language sql stable security definer set search_path = public as $$
  select p.id, p.full_name, p.email, p.deleted_at, coalesce(p.id = o.owner_user_id, false), u.email_confirmed_at is null
  from profiles p
  join operators o on o.id = p.operator_id
  join auth.users u on u.id = p.id
  where p.operator_id = (select auth_operator_id())
  order by p.created_at desc, p.id desc
$$;

-- The company this person may still add someone to. Refuses anyone but the owner of an approved company, and a full
-- team. Switched-off members count, so switching off cannot be used to send invitations without end. The company
-- stays locked, so two invitations at once cannot both take the last place.
create function company_with_room(p_owner uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  company uuid;
begin
  select o.id into company from operators o join profiles p on p.operator_id = o.id
    where p.id = p_owner and p.deleted_at is null and o.owner_user_id = p.id and o.status = 'approved'
    for update of o;
  if company is null then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;
  if (select count(*) from profiles where operator_id = company and id <> p_owner)
    >= (select (value #>> '{}')::integer from settings where key = 'company_team_limit') then
    raise exception 'TEAM_FULL' using errcode = 'P0001';
  end if;
  return company;
end;
$$;

-- Links a new, unaccepted invitation to the owner's company. Any other account is refused, so a company cannot pull
-- someone's account into its console.
create function add_company_member(p_owner uuid, p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  company uuid := company_with_room(p_owner);
begin
  update profiles p set role = 'operator', operator_id = company
    from auth.users u
    where p.id = p_user and u.id = p.id and u.invited_at is not null and u.email_confirmed_at is null
      and p.role = 'customer' and p.operator_id is null and p.company_id is null and p.deleted_at is null;
  if not found then
    raise exception 'CONFLICT' using errcode = 'P0001';
  end if;
end;
$$;

-- Switching someone off is allowed even while the company is suspended; switching them on needs approval.
create function set_company_member_access(p_user uuid, p_active boolean) returns void
language plpgsql security definer set search_path = public as $$
declare
  company uuid := auth_operator_id();
begin
  if not is_company_owner() or p_user = auth.uid() or (p_active and not operator_can_write(company)) then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;
  update profiles set deleted_at = case when p_active then null else coalesce(deleted_at, now()) end
    where id = p_user and operator_id = company;
  if not found then
    raise exception 'NOT_FOUND' using errcode = 'P0001';
  end if;
end;
$$;

revoke execute on function company_team(), set_company_member_access(uuid, boolean) from public, anon;
grant execute on function company_team(), set_company_member_access(uuid, boolean) to authenticated;
revoke execute on function company_with_room(uuid), add_company_member(uuid, uuid)
  from public, anon, authenticated;
grant execute on function company_with_room(uuid), add_company_member(uuid, uuid) to service_role;
