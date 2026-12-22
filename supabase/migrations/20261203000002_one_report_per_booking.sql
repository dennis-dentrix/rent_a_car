-- A booking has one pickup report and one return report (owner, 3 December 2026). A trigger and not a unique index:
-- reports are evidence and are never deleted, so a booking that already holds two must not stop the migration.
create function refuse_second_report() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  -- Holds the booking, so two reports saved at the same moment cannot both find none.
  perform 1 from bookings where id = new.booking_id for update;
  if inspection_recorded(new.booking_id, new.type) then
    raise exception 'INSPECTION_EXISTS' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke execute on function refuse_second_report() from public, anon, authenticated;

create trigger handover_records_once before insert on handover_records
  for each row execute function refuse_second_report();
