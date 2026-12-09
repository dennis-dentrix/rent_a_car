-- A report may be corrected until both sides have signed it; after that it never changes (owner, 3 December 2026).
-- Correcting it takes away the one signature already given, since that was given for the report as it was.

create function signed_by_both(p_record_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select count(*) = 2 from inspection_signatures where handover_record_id = p_record_id
$$;

create or replace function pickup_signed(p_booking_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select signed_by_both((
    select id from handover_records where booking_id = p_booking_id and type = 'pickup'
    order by recorded_at desc, id desc limit 1))
$$;

-- Each correction is a new revision, and a signature says which revision was read.
alter table handover_records
  add column revision integer not null default 1,
  add column edited_by uuid references profiles (id);
alter table inspection_signatures add column report_revision integer not null default 1;

-- The share lock waits for a correction being saved at the same moment, then sees its new revision.
create function check_signature_revision() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.report_revision is distinct from
    (select revision from handover_records where id = new.handover_record_id for share) then
    raise exception 'CONFLICT' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger inspection_signatures_revision before insert on inspection_signatures
  for each row execute function check_signature_revision();

create function keep_signed_report() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  line jsonb := to_jsonb(case when tg_op = 'DELETE' then old else new end);
begin
  if signed_by_both(coalesce(line ->> 'handover_record_id', line ->> 'id')::uuid) then
    raise exception 'INSPECTION_SIGNED' using errcode = 'P0001';
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

-- Reports are still never deleted, and a file or signature is never rewritten.
drop trigger handover_records_append_only on handover_records;
create trigger handover_records_kept before delete on handover_records
  for each row execute function block_changes();
create trigger handover_records_signed before update on handover_records
  for each row execute function keep_signed_report();

drop trigger inspection_files_append_only on inspection_files;
create trigger inspection_files_append_only before update on inspection_files
  for each row execute function block_changes();
create trigger inspection_files_signed before insert or delete on inspection_files
  for each row execute function keep_signed_report();

drop trigger inspection_signatures_append_only on inspection_signatures;
create trigger inspection_signatures_append_only before update on inspection_signatures
  for each row execute function block_changes();
create trigger inspection_signatures_signed before delete on inspection_signatures
  for each row execute function keep_signed_report();

-- What the report said before a correction stays in the audit log.
create trigger handover_records_audit after update on handover_records
  for each row execute function write_audit();

-- A corrected mileage is a new reading, unless the car has been read again since: then the later figure stands.
create function log_corrected_mileage() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (
    select 1 from odometer_readings r
    where r.vehicle_id = new.vehicle_id and r.created_at > new.recorded_at
      and (r.booking_id, r.source) is distinct from (new.booking_id, new.type)
  ) then
    insert into odometer_readings (vehicle_id, km, source, booking_id, recorded_by, note)
    values (new.vehicle_id, new.mileage_km, new.type, new.booking_id, new.edited_by,
      'Corrected on the inspection report');
  end if;
  return new;
end;
$$;
create trigger handover_records_mileage_corrected after update of mileage_km on handover_records
  for each row when (new.mileage_km is distinct from old.mileage_km and new.mileage_km is not null)
  execute function log_corrected_mileage();

-- Saves a correction in one go. Only the API calls this, after checking the company and its files.
-- The lock makes a signature and a correction take turns.
create function amend_inspection(
  p_record_id uuid,
  p_editor uuid,
  p_report jsonb,
  p_keep uuid[],
  p_files jsonb
) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform 1 from handover_records where id = p_record_id for update;
  if signed_by_both(p_record_id) then
    raise exception 'INSPECTION_SIGNED' using errcode = 'P0001';
  end if;
  delete from inspection_signatures where handover_record_id = p_record_id;
  delete from inspection_codes where handover_record_id = p_record_id;
  update handover_records set
    fuel_level = p_report ->> 'fuel_level',
    mileage_km = (p_report ->> 'mileage_km')::integer,
    condition_notes = p_report ->> 'condition_notes',
    damage_noted = (p_report ->> 'damage_noted')::boolean,
    checklist = p_report -> 'checklist',
    revision = revision + 1,
    edited_by = p_editor
  where id = p_record_id;
  delete from inspection_files where handover_record_id = p_record_id and id <> all (p_keep);
  insert into inspection_files (handover_record_id, kind, label, caption, storage_path, content_type, size_bytes)
  select p_record_id, added.kind, added.label, added.caption, added.storage_path, added.content_type, added.size_bytes
  from jsonb_populate_recordset(null::inspection_files, p_files) as added;
end;
$$;
revoke execute on function amend_inspection(uuid, uuid, jsonb, uuid[], jsonb) from public, anon, authenticated;
grant execute on function amend_inspection(uuid, uuid, jsonb, uuid[], jsonb) to service_role;
