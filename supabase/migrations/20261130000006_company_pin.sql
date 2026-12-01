-- A company pins where it is, and renters see that point on its listed cars (owner, 30 November 2026).
alter table operators
  add column latitude numeric(9, 6) check (latitude between -90 and 90),
  add column longitude numeric(9, 6) check (longitude between -180 and 180),
  add constraint operators_pin_complete check ((latitude is null) = (longitude is null));
grant update (latitude, longitude) on operators to authenticated;

-- Only the point, and only for cars renters may see. Read past Row Level Security, like the list of cars itself.
create view public_car_pins as
  select car.id as vehicle_id, company.latitude::double precision as latitude,
    company.longitude::double precision as longitude
  from vehicles car
  join operators company on company.id = car.operator_id
  where company.latitude is not null and car.id in (select id from public_vehicles);
grant select on public_car_pins to anon, authenticated;
