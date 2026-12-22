-- A company may delete a car and get it back for a while (owner, 2 December 2026). Deleting hides the car and keeps
-- the row; once the retention period has passed, a job erases it for good, unless a booking or inspection report
-- still points at it. A car with history stays hidden, because those records are evidence and must not lose their car.
alter table vehicles
  add column deleted_at timestamptz,
  add column status_before_delete vehicle_status,
  -- A deleted car is never offered: every availability and listing rule already skips a retired car.
  add constraint vehicles_deleted_is_retired check (deleted_at is null or status = 'retired');

insert into settings (key, value) values ('deleted_retention_days', '30') on conflict (key) do nothing;

-- Read by callers who cannot read settings: the purge job, and the trash list that shows when a car is erased.
create function deleted_retention_days() returns integer
language sql stable security definer set search_path = public as $$
  select (value #>> '{}')::integer from settings where key = 'deleted_retention_days'
$$;
revoke execute on function deleted_retention_days() from public, anon;

-- Lists of live cars, newest first, per company; the trash sweep looks up by deletion time.
create index vehicles_operator_list_idx on vehicles (operator_id, created_at desc, id desc) where deleted_at is null;
create index vehicles_deleted_idx on vehicles (deleted_at desc, id desc) where deleted_at is not null;
drop index vehicles_operator_id_idx;
create index bookings_vehicle_id_idx on bookings (vehicle_id);

-- Runs as the caller, so Row Level Security decides whose car it is: a car that is not theirs is not found.
create function delete_vehicle(p_vehicle_id uuid) returns void
language plpgsql as $$
begin
  if exists (
    select 1 from bookings
    where vehicle_id = p_vehicle_id
      and status not in ('quoted', 'closed', 'cancelled', 'expired', 'declined')
  ) then
    raise exception 'VEHICLE_HAS_OPEN_BOOKINGS' using errcode = 'P0001';
  end if;
  update vehicles
  set status_before_delete = status, status = 'retired', deleted_at = now()
  where id = p_vehicle_id and deleted_at is null;
  if not found then raise exception 'NOT_FOUND' using errcode = 'P0001'; end if;
end;
$$;

create function restore_vehicle(p_vehicle_id uuid) returns void
language plpgsql as $$
begin
  update vehicles
  set status = status_before_delete, status_before_delete = null, deleted_at = null
  where id = p_vehicle_id and deleted_at is not null;
  if not found then raise exception 'NOT_FOUND' using errcode = 'P0001'; end if;
end;
$$;

revoke execute on function delete_vehicle(uuid), restore_vehicle(uuid) from public, anon;

-- Erases cars deleted longer ago than the retention period and returns their photo paths, so the job can remove the
-- files. A car with a booking or an inspection report is left as it is. Its trackers and owner agreement go with it.
create function purge_deleted_vehicles() returns text[]
language plpgsql security definer set search_path = public as $$
declare
  doomed uuid[];
  paths text[];
begin
  select coalesce(array_agg(v.id), '{}') into doomed
  from vehicles v
  where v.deleted_at < now() - make_interval(days => deleted_retention_days())
    and not exists (select 1 from bookings b where b.vehicle_id = v.id)
    and not exists (select 1 from handover_records h where h.vehicle_id = v.id);

  delete from vehicle_trackers where vehicle_id = any (doomed);
  delete from ownership_agreements where vehicle_id = any (doomed);
  update quotes set vehicle_id = null where vehicle_id = any (doomed);
  update enquiries set vehicle_id = null where vehicle_id = any (doomed);
  with erased as (delete from vehicles where id = any (doomed) returning photo_paths)
  select coalesce(array_agg(p), '{}') into paths from erased, unnest(erased.photo_paths) as p;
  return paths;
end;
$$;

revoke execute on function purge_deleted_vehicles() from public, anon, authenticated;
grant execute on function purge_deleted_vehicles() to service_role;
