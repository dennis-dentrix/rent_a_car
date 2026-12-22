-- The platform watches a rental company's cars and does not change them (owner, 4 December 2026). Admin and staff
-- still read every car; they write only the cars and records no company owns. The rules are restrictive: they narrow
-- what the existing policies allow, and leave a company's own policies as they were. Picture moderation, the purge of
-- deleted cars, and the mileage taken from inspections run as the database owner and are not affected.

-- `scope` is the SQL that finds the row's operator, as in add_operator_policies.
create function keep_platform_off_company_rows(t text, scope text) returns void
language plpgsql set search_path = public, pg_temp as $$
declare
  allowed text := format('(not (select is_staff()) or (%s) is null)', scope);
begin
  execute format('create policy %I on %I as restrictive for insert to authenticated with check %s',
    t || '_platform_insert', t, allowed);
  execute format('create policy %I on %I as restrictive for update to authenticated using %s with check %s',
    t || '_platform_update', t, allowed, allowed);
  execute format('create policy %I on %I as restrictive for delete to authenticated using %s',
    t || '_platform_delete', t, allowed);
end;
$$;
revoke execute on function keep_platform_off_company_rows(text, text) from public, anon, authenticated;

select keep_platform_off_company_rows('vehicles', 'operator_id');
select keep_platform_off_company_rows('vehicle_owners', 'operator_id');
select keep_platform_off_company_rows('vehicle_owner_private', 'owner_operator(owner_id)');
select keep_platform_off_company_rows(t, 'vehicle_operator(vehicle_id)') from unnest(array[
  'ownership_agreements', 'vehicle_trackers', 'vehicle_blocks', 'odometer_readings'
]) as t;
