-- The admin's view of every rental company (owner, 4 December 2026): one row each, with how its fleet, hires, and
-- ratings stand, so a page of companies is one query. Both views read with the caller's own rights, so Row Level
-- Security still decides who sees which rows.

create view admin_companies with (security_invoker = true) as
select o.id, o.business_name, o.slug, o.phone, o.email, o.status, o.status_reason, o.registration_number,
  o.kra_pin, o.address, o.about, o.logo_path, o.created_at, o.verified_at, o.owner_user_id,
  cars.cars_total, cars.cars_active,
  hires.bookings_total, hires.bookings_open, hires.hires_completed, hires.completed_kes, hires.no_shows,
  hires.last_booking_at, cancels.company_cancellations,
  reviews.rating_count, reviews.rating_average, team.team_size,
  exists (select 1 from operator_signatures s where s.operator_id = o.id) as has_signed_agreement
from operators o
cross join lateral (
  select count(*)::integer as cars_total, (count(*) filter (where v.status = 'active'))::integer as cars_active
  from vehicles v where v.operator_id = o.id and v.deleted_at is null
) cars
cross join lateral (
  select count(*)::integer as bookings_total,
    (count(*) filter (where b.status in ('pending_payment', 'confirmed', 'ready', 'active')))::integer as bookings_open,
    (count(*) filter (where b.status in ('returned', 'closed')))::integer as hires_completed,
    coalesce(sum(b.total_kes) filter (where b.status in ('returned', 'closed')), 0)::bigint as completed_kes,
    (count(*) filter (where b.no_show_at is not null))::integer as no_shows,
    max(b.created_at) as last_booking_at
  from bookings b where b.operator_id = o.id
) hires
cross join lateral (
  select count(*)::integer as company_cancellations
  from bookings b
  join booking_status_events e on e.booking_id = b.id and e.to_status = 'cancelled'
  join profiles p on p.id = e.actor_id and p.operator_id = b.operator_id
  where b.operator_id = o.id
) cancels
cross join lateral (
  select count(*)::integer as rating_count, round(avg(r.rating), 1)::float8 as rating_average
  from car_reviews r join vehicles v on v.id = r.vehicle_id
  where v.operator_id = o.id and not r.is_hidden
) reviews
cross join lateral (
  select count(*)::integer as team_size from profiles p where p.operator_id = o.id and p.deleted_at is null
) team;

-- When a company's standing changed, from the audit log. Only an admin may read that log.
create view operator_status_history with (security_invoker = true) as
select a.id, a.row_id as operator_id, a.new_values ->> 'status' as status,
  a.new_values ->> 'status_reason' as reason, p.full_name as actor, a.created_at
from audit_log a
left join profiles p on p.id = a.actor_id
where a.table_name = 'operators' and a.old_values ->> 'status' is distinct from a.new_values ->> 'status';

-- New views start with every right granted, writes included, so all are taken back before reading is given.
revoke all on admin_companies, operator_status_history from public, anon, authenticated;
grant select on admin_companies, operator_status_history to authenticated;

create index audit_log_operator_idx on audit_log (row_id, created_at desc, id desc) where table_name = 'operators';
create index bookings_operator_created_idx on bookings (operator_id, created_at desc, id desc);

-- The admin searches companies by part of their name.
create extension if not exists pg_trgm with schema extensions;
create index operators_name_search_idx on operators using gin (business_name extensions.gin_trgm_ops);
