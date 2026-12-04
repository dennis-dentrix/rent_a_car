-- New dates for a company's booking. A renter asks by message and the company applies them (owner, 1 December 2026),
-- under the same limits as before: once, and not close to pickup. change_booking_dates() does the move for both.

-- operator_change_booking_dates() names the booking here, after checking the caller runs it. A browser cannot set it.
create or replace function lock_changeable_booking(p_booking_id uuid) returns bookings
language plpgsql security definer set search_path = public as $$
declare
  b bookings;
  is_callers boolean;
begin
  select * into b from bookings where id = p_booking_id for update;
  is_callers := coalesce(b.customer_id = auth.uid(), false)
    or coalesce(current_setting('carvo.company_change', true) = b.id::text, false);
  if b.id is null or not is_callers then
    raise exception 'NOT_FOUND' using errcode = 'P0001';
  end if;
  if b.status = any (array['pending_payment', 'confirmed', 'ready']::booking_status[]) then
    return b;
  end if;
  raise exception 'INVALID_STATUS_TRANSITION' using errcode = 'P0001';
end;
$$;

create function operator_change_booking_dates(p_booking_id uuid, p_quote_id uuid) returns bookings
language plpgsql security definer set search_path = public as $$
declare
  booking bookings := lock_run_booking(p_booking_id);
begin
  perform set_config('carvo.company_change', booking.id::text, true);
  booking := change_booking_dates(booking.id, p_quote_id);
  perform set_config('carvo.company_change', '', true);
  return booking;
end;
$$;
revoke execute on function operator_change_booking_dates(uuid, uuid) from public, anon;
grant execute on function operator_change_booking_dates(uuid, uuid) to authenticated;

-- A booking moved to a new quote takes that quote's security deposit.
create function follow_new_quote() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.security_deposit_kes := (select security_deposit_kes from quotes where id = new.quote_id);
  return new;
end;
$$;
create trigger bookings_follow_new_quote before update of quote_id on bookings
  for each row when (new.quote_id is distinct from old.quote_id) execute function follow_new_quote();

create function name_who_moved_dates() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.actor_id is distinct from (select customer_id from bookings where id = new.booking_id) then
    new.note := 'Dates changed by the company';
  end if;
  return new;
end;
$$;
create trigger booking_status_events_who_moved before insert on booking_status_events
  for each row when (new.note = 'Dates changed by the customer') execute function name_who_moved_dates();
