-- A document may hold several files, such as both sides of a card (owner, 30 November 2026). Each is reviewed on its
-- own, and the document is accepted only when every file still standing is.

-- A newer upload used to replace a file waiting for review. It now replaces only a refused one.
create function keep_unreviewed_documents() returns trigger
language plpgsql set search_path = public as $$
begin
  return null;
end;
$$;
create trigger documents_keep_unreviewed before update of status on documents
  for each row when (old.status = 'uploaded' and new.status = 'replaced')
  execute function keep_unreviewed_documents();

-- The ID and the licence need one accepted file, and no file sent for this booking still waiting or refused. A file
-- kept on the profile alone cannot be reviewed from the booking, so it never holds the booking back. The agreement
-- needs one accepted copy for the booking.
create or replace function documents_verified(p_customer_id uuid, p_booking_id uuid) returns boolean
language sql stable as $$
  with standing as (
    select type, status, booking_id is not distinct from p_booking_id as is_for_booking from documents
    where owner_id = p_customer_id and file_confirmed_at is not null and status <> 'replaced'
      and (booking_id = p_booking_id or (booking_id is null and type <> 'agreement'))
  )
  select count(*) = 3 from (
    select type from standing
    where type in ('national_id', 'driving_licence', 'agreement')
    group by type
    having bool_or(status = 'verified')
      and (type = 'agreement' or not bool_or(is_for_booking and status <> 'verified'))
  ) accepted
$$;
