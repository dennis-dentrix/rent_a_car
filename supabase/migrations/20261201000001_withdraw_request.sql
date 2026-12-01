-- A renter may withdraw a request the company has not answered (owner, 1 December 2026: cancel any time before
-- pickup). Confirmed bookings are cancelled by cancel_booking.
create function withdraw_request(p_booking_id uuid, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform 1 from bookings
  where id = p_booking_id and customer_id = auth.uid() and status = 'requested'
  for update;
  if not found then
    raise exception 'NOT_FOUND' using errcode = 'P0001';
  end if;
  perform transition_booking(p_booking_id, 'cancelled', auth.uid(), p_reason);
end;
$$;
revoke execute on function withdraw_request(uuid, text) from public, anon;
grant execute on function withdraw_request(uuid, text) to authenticated;
