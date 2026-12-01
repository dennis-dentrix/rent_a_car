-- A company's hire starts only when both sides have signed the pickup report (owner, 1 December 2026). The latest
-- pickup report counts: a correction is a new report, and it has to be signed again.
create function pickup_signed(p_booking_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select count(*) = 2 from inspection_signatures
  where handover_record_id = (
    select id from handover_records where booking_id = p_booking_id and type = 'pickup'
    order by recorded_at desc, id desc limit 1)
$$;
revoke execute on function pickup_signed(uuid) from public, anon, authenticated;

create function require_signed_pickup() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not pickup_signed(new.id) then
    raise exception 'INSPECTION_UNSIGNED' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
-- Carvo's own earlier bookings have no company to sign them, so they are left as they were.
create trigger bookings_signed_pickup before update of status on bookings
  for each row when (new.status = 'active' and old.status is distinct from 'active' and new.operator_id is not null)
  execute function require_signed_pickup();

-- What a renter agrees to by booking a car: the company's rules for its class, falling back to its general ones field
-- by field, the minimum driver age, and when a cancellation counts as late. The company's minimum hire days are left
-- out, as booking does not enforce them.
create function car_rules(p_vehicle_id uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_strip_nulls(jsonb_build_object(
    'min_age', minimum_age_for(car.id),
    'cross_border', coalesce(own.cross_border, general.cross_border),
    'daily_km_limit', coalesce(own.daily_km_limit, general.daily_km_limit),
    'fuel_policy', coalesce(own.fuel_policy, general.fuel_policy),
    'rules', case when cardinality(own.rules) > 0 then own.rules else general.rules end,
    'late_cancel_hours',
      (select (value #>> '{}')::integer from settings where key = 'cancellation_window_hours')))
  from vehicles car
  left join operator_policies own on own.operator_id = car.operator_id and own.class_id = car.class_id
  left join operator_policies general on general.operator_id = car.operator_id and general.class_id is null
  where car.id = p_vehicle_id and car.operator_id is not null
$$;
revoke execute on function car_rules(uuid) from public;
grant execute on function car_rules(uuid) to anon, authenticated, service_role;

-- The rules are kept with the booking as they stood when it was made, so a later change by the company does not
-- change what was agreed.
alter table bookings add column terms jsonb;

create function keep_booking_terms() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.terms := car_rules(new.vehicle_id);
  return new;
end;
$$;
create trigger bookings_keep_terms before insert on bookings
  for each row when (new.vehicle_id is not null) execute function keep_booking_terms();
