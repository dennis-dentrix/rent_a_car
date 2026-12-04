-- The platform watches a rental company's bookings but does not process them (owner, 4 December 2026). Admin and
-- staff still process a booking that no company runs, since nobody else can. A person's own booking is not affected.

create function company_runs(p_booking_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from bookings where id = p_booking_id and operator_id is not null)
$$;

-- Every change of status writes an event naming who made it, so this one check covers every way of moving a booking,
-- including creating one at the office.
create function refuse_platform_move() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (
    select 1 from bookings b join profiles p on p.id = new.actor_id
    where b.id = new.booking_id and b.operator_id is not null and p.role in ('staff', 'admin')
      and new.actor_id is distinct from b.customer_id
  ) then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger booking_events_company_only before insert on booking_status_events
  for each row execute function refuse_platform_move();

-- Preparing the car, no-shows, date changes, and renter documents all start here.
create or replace function lock_run_booking(p_booking_id uuid) returns bookings
language plpgsql security definer set search_path = public as $$
declare
  held bookings;
begin
  select * into held from bookings where id = p_booking_id for update;
  if held.id is null
     or not ((is_staff() and held.operator_id is null) or operator_can_write(held.operator_id)) then
    raise exception 'NOT_FOUND' using errcode = 'P0001';
  end if;
  return held;
end;
$$;

-- Staff read every booking, and write only those no company runs: not even the car of one can be swapped.
drop policy bookings_staff on bookings;
select add_staff_read_policy('bookings');
create policy bookings_platform_write on bookings for all to authenticated
  using ((select is_staff()) and operator_id is null)
  with check ((select is_staff()) and operator_id is null);

alter policy handover_staff_insert on handover_records
  with check ((select is_staff()) and not company_runs(booking_id));

-- A renter's document is the platform's to check only where a booking it serves has no company. Also a column the
-- API can filter the queue by.
create function platform_checks(d documents) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when d.booking_id is not null then not company_runs(d.booking_id)
    else exists (select 1 from bookings b where b.customer_id = d.owner_id and b.operator_id is null)
  end
$$;

alter policy documents_staff_review on documents
  using ((select is_staff()) and platform_checks(documents))
  with check ((select is_staff()) and platform_checks(documents));

-- Confirming a booking that waits for payment was done for companies by staff, so the company now does it itself,
-- saying how it was paid or agreed. A renter's request is still answered, not confirmed here.
create or replace function operator_move_booking(p_booking_id uuid, p_to booking_status, p_note text) returns bookings
language plpgsql security definer set search_path = public as $$
declare
  hire bookings := lock_run_booking(p_booking_id);
begin
  if not (p_to in ('ready', 'active', 'returned', 'closed', 'cancelled')
          or (p_to = 'confirmed' and hire.status = 'pending_payment')) then
    raise exception 'INVALID_STATUS_TRANSITION' using errcode = 'P0001';
  end if;
  if p_to in ('confirmed', 'cancelled') and coalesce(trim(p_note), '') = '' then
    raise exception 'VALIDATION_FAILED' using errcode = 'P0001';
  end if;
  return transition_booking(hire.id, p_to, auth.uid(), p_note);
end;
$$;
