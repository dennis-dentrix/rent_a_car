-- Who accepted which terms, and when (owner, 3 December 2026). The sign-up form sends the version that was ticked;
-- the time is the database's. A row is never changed, so a later version adds a row.
create table terms_acceptances (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade,
  terms_version text not null,
  created_at timestamptz not null default now()
);
create index terms_acceptances_profile on terms_acceptances (profile_id, created_at desc, id desc);
create trigger terms_acceptances_append_only before update on terms_acceptances
  for each row execute function block_changes();

-- No policy lets anyone write: only the sign-up trigger does.
select ensure_rls_enabled();
select add_staff_read_policy('terms_acceptances');
create policy terms_acceptances_own_read on terms_acceptances for select to authenticated
  using (profile_id = (select auth.uid()));

create function record_terms_acceptance() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into terms_acceptances (profile_id, terms_version)
  values (new.id, left(new.raw_user_meta_data ->> 'terms_version', 20));
  return new;
end;
$$;

-- Triggers on one event run in name order, so the profile (on_auth_user_created) exists by now.
create trigger on_auth_user_terms after insert on auth.users
  for each row when (new.raw_user_meta_data ->> 'terms_version' is not null)
  execute function record_terms_acceptance();
