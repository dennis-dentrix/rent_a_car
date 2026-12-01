-- Mileage is a log of readings, never edited (owner, 30 November 2026). Readings come from pickup and return
-- inspections, or by hand. The car's mileage is the latest reading.
create table odometer_readings (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references vehicles (id) on delete cascade,
  km integer not null check (km between 0 and 5000000),
  source text not null check (source in ('opening', 'pickup', 'return', 'manual')),
  booking_id uuid references bookings (id),
  note text check (char_length(note) <= 500),
  recorded_by uuid references profiles (id) default auth.uid(),
  created_at timestamptz not null default now()
);
create index odometer_readings_vehicle_idx on odometer_readings (vehicle_id, created_at desc, id desc);
create index odometer_readings_booking_idx on odometer_readings (booking_id);

-- What was already known, before the rules below start: past inspections, then each car's present figure.
insert into odometer_readings (vehicle_id, km, source, booking_id, recorded_by, created_at)
select vehicle_id, mileage_km, type, booking_id, recorded_by, recorded_at from handover_records
where mileage_km is not null and vehicle_id is not null;
insert into odometer_readings (vehicle_id, km, source, recorded_by)
select id, mileage_km, 'opening', null from vehicles where mileage_km is not null;

create trigger odometer_readings_append_only
  before update on odometer_readings for each row execute function block_changes();

select ensure_rls_enabled();
select add_staff_policy('odometer_readings');
create policy odometer_operator_read on odometer_readings for select to authenticated
  using (operates(vehicle_operator(vehicle_id)));
create policy odometer_operator_insert on odometer_readings for insert to authenticated
  with check (operator_can_write(vehicle_operator(vehicle_id)) and source = 'manual');

-- A reading by hand that goes backwards must say why; then the car takes the new figure.
create function apply_odometer_reading() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  known integer := (select mileage_km from vehicles where id = new.vehicle_id for update);
begin
  if new.source = 'manual' and new.km < known and coalesce(trim(new.note), '') = '' then
    raise exception 'MILEAGE_LOWER' using errcode = 'P0001';
  end if;
  update vehicles set mileage_km = new.km where id = new.vehicle_id and mileage_km is distinct from new.km;
  return new;
end;
$$;
create trigger odometer_readings_apply after insert on odometer_readings
  for each row execute function apply_odometer_reading();

create function log_handover_mileage() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into odometer_readings (vehicle_id, km, source, booking_id, recorded_by)
  values (new.vehicle_id, new.mileage_km, new.type, new.booking_id, new.recorded_by);
  return new;
end;
$$;
create trigger handover_records_mileage after insert on handover_records
  for each row when (new.mileage_km is not null and new.vehicle_id is not null)
  execute function log_handover_mileage();

create function log_opening_mileage() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into odometer_readings (vehicle_id, km, source)
  values (new.id, new.mileage_km, 'opening');
  return new;
end;
$$;
create trigger vehicles_opening_mileage after insert on vehicles
  for each row when (new.mileage_km is not null) execute function log_opening_mileage();
