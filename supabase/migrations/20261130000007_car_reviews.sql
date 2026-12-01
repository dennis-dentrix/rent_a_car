-- Renters rate a hire once it has ended (owner, 30 November 2026). One rating per booking. It shows on the car without
-- the renter's name, at once; staff can hide one.
create table car_reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references bookings (id) on delete cascade,
  vehicle_id uuid not null references vehicles (id) on delete cascade,
  customer_id uuid not null references profiles (id),
  rating smallint not null check (rating between 1 and 5),
  comment text check (char_length(comment) <= 500),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index car_reviews_vehicle_idx on car_reviews (vehicle_id, created_at desc, id desc);
create index car_reviews_customer_idx on car_reviews (customer_id);
create trigger car_reviews_audit after insert or update or delete on car_reviews
  for each row execute function write_audit();

select ensure_updated_at_triggers();
select ensure_rls_enabled();
select add_staff_policy('car_reviews');
create policy car_reviews_own_read on car_reviews for select to authenticated
  using (customer_id = (select auth.uid()));
create policy car_reviews_operator_read on car_reviews for select to authenticated
  using (operates(vehicle_operator(vehicle_id)));

-- The only way a renter writes one: their own booking, after the car is back.
create function leave_review(p_booking_id uuid, p_rating integer, p_comment text) returns car_reviews
language plpgsql security definer set search_path = public as $$
declare
  hire bookings;
  made car_reviews;
begin
  select * into hire from bookings where id = p_booking_id and customer_id = auth.uid();
  if not found then
    raise exception 'NOT_FOUND' using errcode = 'P0001';
  end if;
  if hire.status not in ('returned', 'closed') or hire.vehicle_id is null then
    raise exception 'REVIEW_NOT_ALLOWED' using errcode = 'P0001';
  end if;
  insert into car_reviews (booking_id, vehicle_id, customer_id, rating, comment)
  values (hire.id, hire.vehicle_id, hire.customer_id, p_rating, nullif(trim(p_comment), ''))
  returning * into made;
  return made;
end;
$$;
revoke execute on function leave_review(uuid, integer, text) from public, anon;
grant execute on function leave_review(uuid, integer, text) to authenticated;

-- What anyone may see: no names and no bookings.
create view public_car_reviews as
  select id, vehicle_id, rating, comment, created_at from car_reviews where not is_hidden;
create view public_car_ratings as
  select vehicle_id, round(avg(rating), 1)::double precision as average, count(*)::integer as count
  from public_car_reviews
  group by vehicle_id;
grant select on public_car_reviews, public_car_ratings to anon, authenticated;
