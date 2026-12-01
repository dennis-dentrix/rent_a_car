-- Security hardening. The public key lets anyone call the database directly, so every rule below holds without the API.

-- 1. A view runs with its owner's rights, which skips Row Level Security. Supabase grants every new table and view full
--    rights, so a simple view could be written through by anyone. Views are for reading only.
do $$
declare
  shown text;
begin
  for shown in select viewname from pg_views where schemaname = 'public' loop
    execute format('revoke insert, update, delete, truncate on %I from anon, authenticated', shown);
  end loop;
end;
$$;

-- A visitor never writes a table directly, and nobody signed in empties one.
revoke insert, update, delete, truncate on all tables in schema public from anon;
revoke truncate on all tables in schema public from authenticated;
alter default privileges in schema public revoke insert, update, delete, truncate on tables from anon;
alter default privileges in schema public revoke truncate on tables from authenticated;

-- 2. A person changes only their own details. Email decides who is invited as staff and where emails go, so it follows
--    the sign-in account and nothing else. Database functions that run as their owner are not held back by this.
create function guard_profile_columns() returns trigger
language plpgsql set search_path = public, pg_temp as $$
declare
  own text[] := array['full_name', 'phone', 'marketing_opt_in', 'avatar_path', 'updated_at'];
begin
  if current_user = 'authenticated' and not is_admin() and to_jsonb(new) - own <> to_jsonb(old) - own then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_guard before update on profiles for each row execute function guard_profile_columns();

create function sync_profile_email() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update profiles set email = new.email where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed after update of email on auth.users
  for each row when (old.email is distinct from new.email) execute function sync_profile_email();

update profiles p set email = u.email from auth.users u where u.id = p.id and p.email is distinct from u.email;

-- 3. Someone with an authenticator app has no role until they have used it: a stolen password alone must not open
--    staff, admin, or company data by calling the database past the API.
create function session_is_strong() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
    or not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified')
$$;

create or replace function auth_role() returns user_role
language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid() and deleted_at is null and session_is_strong()
$$;

create or replace function auth_company_id() returns uuid
language sql stable security definer set search_path = public as $$
  select company_id from profiles where id = auth.uid() and deleted_at is null and session_is_strong()
$$;

create or replace function auth_operator_id() returns uuid
language sql stable security definer set search_path = public as $$
  select operator_id from profiles where id = auth.uid() and deleted_at is null and session_is_strong()
$$;

-- 4. A document counts as arrived only after the server has checked the file and pinned its version.
create function refuse_unchecked_file() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  raise exception 'VALIDATION_FAILED' using errcode = 'P0001';
end;
$$;

create trigger documents_checked_file before update of file_confirmed_at on documents
  for each row when (old.file_confirmed_at is null and new.file_confirmed_at is not null and new.file_etag is null)
  execute function refuse_unchecked_file();

-- 5. An inspection file is opened with a signed link to its path, so a path outside the booking's own folder would
--    hand out someone else's file, such as an identity document.
create function check_inspection_file_path() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  if current_user = 'authenticated' and (position('..' in new.storage_path) > 0 or not exists (
    select 1 from handover_records h
    where h.id = new.handover_record_id and starts_with(new.storage_path, 'inspections/' || h.booking_id || '/')
  )) then
    raise exception 'VALIDATION_FAILED' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger inspection_files_check_path before insert on inspection_files
  for each row execute function check_inspection_file_path();

alter table inspection_files add constraint inspection_files_content_type_check
  check (content_type in ('image/jpeg', 'image/png', 'image/webp', 'application/pdf'));

-- 6. The website's enquiry form emails the address typed into it, so it must not be usable to flood someone.
create index enquiries_form_email_idx on enquiries (lower(email), created_at desc) where source = 'form';

create function limit_form_enquiries() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (
    select count(*) from enquiries
    where source = 'form' and lower(email) = lower(new.email) and created_at > now() - interval '1 hour'
  ) >= 5 then
    raise exception 'RATE_LIMITED' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger enquiries_limit before insert on enquiries
  for each row when (new.source = 'form') execute function limit_form_enquiries();

-- 7. What a company that nobody has reviewed yet may write. Anyone can sign up and start one.
-- Approved only (owner, 1 December 2026): until then it may edit its own details and nothing else.
create or replace function operator_can_write(p_operator_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select operates(p_operator_id)
    and exists (select 1 from operators o where o.id = p_operator_id and o.status = 'approved')
$$;

-- 8. A renter's phone, email, and date of birth reach a company only once it has a confirmed hire with them (product
--    pack 25.3). Until then it learns their name and nothing else. A hire cancelled after confirmation still counts.
create function has_agreed_hire(p_customer_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from bookings b
    where b.customer_id = p_customer_id and operates(b.operator_id) and (
      b.status in ('confirmed', 'ready', 'active', 'returned', 'closed')
      or exists (select 1 from booking_status_events e where e.booking_id = b.id and e.to_status = 'confirmed')
    )
  )
$$;

alter policy profiles_operator_renter_read on profiles using (has_agreed_hire(id));

-- Read as `renter_name` beside a booking. Only the id of the row handed in is trusted.
create function renter_name(b bookings) returns text
language sql stable security definer set search_path = public as $$
  select p.full_name from bookings k join profiles p on p.id = k.customer_id
  where k.id = b.id and (is_staff() or operates(k.operator_id) or k.customer_id = auth.uid())
$$;

revoke execute on function has_agreed_hire(uuid), renter_name(bookings) from public, anon;
grant execute on function has_agreed_hire(uuid), renter_name(bookings) to authenticated;
