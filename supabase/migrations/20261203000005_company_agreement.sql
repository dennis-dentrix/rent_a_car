-- A company opens the signed agreement of its own booking, with the renter's ID and licence behind it while the hire
-- is ahead or under way. The company signs the agreement wording once, and that signature goes on every agreement a
-- renter signs afterwards (owner, 3 December 2026).

-- A company's signature of the agreement wording. The newest one for the current wording stands; signing again, after
-- the wording or the signatory changes, adds a row.
create table operator_signatures (
  id uuid primary key default gen_random_uuid(),
  operator_id uuid not null references operators (id) on delete cascade,
  signer_id uuid not null references profiles (id),
  signed_name text not null check (length(btrim(signed_name)) between 2 and 120),
  terms_version text not null,
  -- A drawn signature, as a base64 PNG. Kept here so nothing points at a file the company could choose.
  drawing text check (length(drawing) <= 80000),
  ip_address text,
  user_agent text,
  signed_at timestamptz not null default now()
);
create index operator_signatures_newest on operator_signatures (operator_id, signed_at desc, id desc);
create trigger operator_signatures_append_only before update on operator_signatures
  for each row execute function block_changes();

select ensure_rls_enabled();
select add_staff_read_policy('operator_signatures');
create policy operator_signatures_read on operator_signatures for select to authenticated
  using (operates(operator_id));
create policy operator_signatures_give on operator_signatures for insert to authenticated
  with check (operates(operator_id) and signer_id = (select auth.uid()));

-- The booking's signed agreement that counts now: signed online, or an office scan that was accepted.
create function signed_agreement(p_booking_id uuid) returns setof documents
language sql stable security definer set search_path = public as $$
  select * from documents d
  where d.booking_id = p_booking_id and d.type = 'agreement' and d.status = 'verified'
  order by d.created_at desc, d.id desc limit 1
$$;
revoke execute on function signed_agreement(uuid) from public, anon, authenticated;

-- Whether it is signed, and by whom, without opening anything. No row means not signed.
create function operator_agreement(p_booking_id uuid)
returns table (
  signed_name text, signed_at timestamptz, is_online boolean, has_identity boolean, company_signed_by text
)
language plpgsql security definer set search_path = public as $$
declare
  booking bookings := lock_run_booking(p_booking_id);
begin
  return query
    select s.signed_name, coalesce(s.signed_at, d.reviewed_at), s.id is not null,
      booking.status in ('confirmed', 'ready', 'active'),
      s.snapshot -> 'company_signature' ->> 'signed_name'
    from signed_agreement(booking.id) d
    left join agreement_signatures s on s.booking_id = booking.id and s.voided_at is null;
end;
$$;

-- The files of the company's copy, the agreement first. Each ID or licence that goes into it is logged as read.
create function operator_agreement_files(p_booking_id uuid)
returns table (type document_type, storage_path text, content_type text, file_etag text)
language plpgsql security definer set search_path = public as $$
declare
  booking bookings := lock_run_booking(p_booking_id);
  identity documents[] := '{}';
begin
  if not exists (select 1 from signed_agreement(booking.id)) then
    raise exception 'NOT_FOUND' using errcode = 'P0001';
  end if;
  if booking.status in ('confirmed', 'ready', 'active') then
    identity := array(
      select d from booking_identity_documents(booking.id) d
      where d.status in ('uploaded', 'verified') order by d.type, d.created_at);
  end if;
  insert into document_access_log (document_id, accessed_by, reason)
  select file.id, auth.uid(), 'Copy of the signed agreement' from unnest(identity) as file;
  return query
    select file.type, file.storage_path, file.content_type, file.file_etag
    from (
      select a.*, 0 as place from signed_agreement(booking.id) a
      union all
      select i.*, 1 from unnest(identity) i
    ) file
    order by file.place, file.type, file.created_at;
end;
$$;
revoke execute on function operator_agreement(uuid), operator_agreement_files(uuid) from public, anon;
grant execute on function operator_agreement(uuid), operator_agreement_files(uuid) to authenticated;
