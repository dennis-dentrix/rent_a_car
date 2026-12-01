-- What became of a company's own bookings (owner, 1 December 2026): one entry for each confirmed or cancelled in
-- the last weeks (Nairobi). The API counts them. A caller who is not a company's user gets nothing.
create function operator_booking_outcomes(p_weeks integer default 8) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(entry), '[]'::jsonb)
  from (
    select
      date_trunc('week', coalesce(yes.at, off.at) at time zone 'Africa/Nairobi')::date as week,
      yes.at is not null as was_confirmed,
      b.status = 'cancelled' as is_cancelled,
      b.no_show_at is not null as is_no_show,
      case
        when off.actor_id = b.customer_id then 'renter'
        when canceller.operator_id = b.operator_id then 'company'
        when off.at is not null then 'other'
      end as cancelled_by,
      off.note
    from bookings b
    left join lateral (
      select min(e.created_at) as at from booking_status_events e
      where e.booking_id = b.id and e.to_status = 'confirmed'
    ) yes on true
    left join lateral (
      select e.created_at as at, e.actor_id, e.note from booking_status_events e
      where e.booking_id = b.id and e.to_status = 'cancelled' limit 1
    ) off on true
    left join profiles canceller on canceller.id = off.actor_id
    where b.operator_id = (select auth_operator_id())
      and coalesce(yes.at, off.at) >= now() - make_interval(weeks => p_weeks)
  ) entry
$$;
revoke execute on function operator_booking_outcomes(integer) from public, anon;
grant execute on function operator_booking_outcomes(integer) to authenticated;
