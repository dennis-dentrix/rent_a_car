-- Whoever did not take a step is emailed that it was taken (owner, 3 December 2026). Requests, answers,
-- cancellations, date changes, and messages already are; these are the steps that were silent. Each notice is saved
-- in the same transaction as the step.

create function tell_renter(p_booking_id uuid, p_kind text, p_payload jsonb default '{}') returns void
language sql security definer set search_path = public as $$
  select enqueue_notification(p_kind, person.email, b.id, p_payload)
  from bookings b join profiles person on person.id = b.customer_id where b.id = p_booking_id
$$;

-- Carvo's own bookings have no company, and company_email then gives nobody.
create function tell_company(p_booking_id uuid, p_kind text, p_payload jsonb default '{}') returns void
language sql security definer set search_path = public as $$
  select enqueue_notification(p_kind, company_email(b.operator_id), b.id, p_payload)
  from bookings b where b.id = p_booking_id
$$;
revoke execute on function tell_renter(uuid, text, jsonb), tell_company(uuid, text, jsonb)
  from public, anon, authenticated;

create function queue_hire_notice() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform tell_renter(new.booking_id, 'booking_' || new.to_status);
  return new;
end;
$$;
create trigger booking_status_events_hire_notice after insert on booking_status_events
  for each row when (new.to_status in ('active', 'returned') and new.from_status is distinct from new.to_status)
  execute function queue_hire_notice();

create function queue_milestone_notice() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform tell_renter(new.booking_id, 'booking_' || new.step);
  return new;
end;
$$;
create trigger booking_milestones_notice after insert on booking_milestones
  for each row execute function queue_milestone_notice();

create function queue_no_show_notice() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform tell_renter(new.id, 'booking_no_show');
  return new;
end;
$$;
create trigger bookings_no_show_notice after update of no_show_at on bookings
  for each row when (old.no_show_at is null and new.no_show_at is not null)
  execute function queue_no_show_notice();

-- A request to sign that has not left yet is out of date once the report is signed by both, or is corrected.
create function drop_sign_requests(p_record_id uuid) returns void
language sql security definer set search_path = public as $$
  delete from notifications
  where status = 'pending' and kind in ('report_to_sign', 'company_report_to_sign')
    and payload ->> 'inspection_id' = p_record_id::text
$$;
revoke execute on function drop_sign_requests(uuid) from public, anon, authenticated;

create function report_details(report handover_records) returns jsonb
language sql immutable as $$
  select jsonb_build_object('inspection_id', report.id, 'type', report.type)
$$;

-- The first signature asks the other side for theirs. It waits five minutes, as the two often sign on one screen.
create function queue_signature_notice() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  report handover_records := (select h from handover_records h where h.id = new.handover_record_id);
begin
  if signed_by_both(report.id) then
    perform drop_sign_requests(report.id);
    return new;
  end if;
  if new.party = 'operator' then
    perform tell_renter(report.booking_id, 'report_to_sign', report_details(report));
  else
    perform tell_company(report.booking_id, 'company_report_to_sign', report_details(report));
  end if;
  update notifications set send_after = now() + interval '5 minutes'
  where status = 'pending' and payload ->> 'inspection_id' = report.id::text;
  return new;
end;
$$;
create trigger inspection_signatures_notice after insert on inspection_signatures
  for each row execute function queue_signature_notice();

create function queue_correction_notice() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform drop_sign_requests(new.id);
  perform tell_renter(new.booking_id, 'report_changed', report_details(new));
  return new;
end;
$$;
create trigger handover_records_correction_notice after update of revision on handover_records
  for each row execute function queue_correction_notice();

-- The renter is sent the sealed copy by the API; the company hears that it is complete.
create function queue_sealed_notice() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  report handover_records := (select h from handover_records h where h.id = new.handover_record_id);
begin
  perform tell_company(report.booking_id, 'company_report_sealed', jsonb_build_object('type', report.type));
  return new;
end;
$$;
create trigger inspection_reports_notice after insert on inspection_reports
  for each row execute function queue_sealed_notice();

create function queue_company_notice() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform tell_company(new.booking_id, tg_argv[0]);
  return new;
end;
$$;
create trigger agreement_signatures_company_notice after insert on agreement_signatures
  for each row execute function queue_company_notice('company_agreement_signed');
create trigger car_reviews_company_notice after insert on car_reviews
  for each row execute function queue_company_notice('company_review');
