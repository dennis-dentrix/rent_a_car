-- Which of these people have not accepted their invitation, so the team page offers to send it again only to them.
-- Acceptance is recorded by Supabase Auth, which the app cannot read. Admins only, and only ids come back.
create function pending_invites(p_ids uuid[]) returns setof uuid
language sql stable security definer set search_path = public as $$
  select id from auth.users where (select is_admin()) and id = any (p_ids) and email_confirmed_at is null
$$;
revoke execute on function pending_invites(uuid[]) from public, anon;
grant execute on function pending_invites(uuid[]) to authenticated;
