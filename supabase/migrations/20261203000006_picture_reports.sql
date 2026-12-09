-- A visitor reports a public picture; an admin removes it or keeps it (owner, 3 December 2026). A car photo and a
-- company logo are the pictures others see. The storage path says which it is and whose.

create table picture_reports (
  id uuid primary key default gen_random_uuid(),
  path text not null check (path ~ '^(vehicles|logos)/[0-9a-f-]{36}/[^/]+$'),
  reason text not null check (reason in ('offensive', 'misleading', 'personal_information', 'other')),
  details text check (length(details) <= 500),
  status text not null default 'open' check (status in ('open', 'removed', 'kept')),
  decided_by uuid references profiles (id),
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
-- One open report for each picture, however often it is reported.
create unique index picture_reports_one_open on picture_reports (path) where status = 'open';
create index picture_reports_listed on picture_reports (status, created_at desc, id desc);
create trigger picture_reports_audit after update on picture_reports for each row execute function write_audit();

select ensure_rls_enabled();
create policy picture_reports_read on picture_reports for select to authenticated using ((select is_admin()));

-- The car or company that a path names.
create function picture_subject(p_path text) returns uuid
language sql immutable as $$ select split_part(p_path, '/', 2)::uuid $$;

create function is_picture_shown(p_path text) returns boolean
language sql stable security definer set search_path = public as $$
  select case split_part(p_path, '/', 1)
    when 'vehicles' then exists (
      select 1 from vehicles where id = picture_subject(p_path) and p_path = any (photo_paths) and deleted_at is null)
    when 'logos' then exists (select 1 from operators where id = picture_subject(p_path) and logo_path = p_path)
    else false
  end
$$;
revoke execute on function is_picture_shown(text) from public, anon, authenticated;

-- Anyone may report, signed in or not, but only a picture the site really shows.
create function report_picture(p_path text, p_reason text, p_details text) returns void
language plpgsql security definer set search_path = public as $$
declare
  alert_email text;
begin
  if not is_picture_shown(p_path) then
    raise exception 'NOT_FOUND' using errcode = 'P0001';
  end if;
  insert into picture_reports (path, reason, details) values (p_path, p_reason, p_details)
  on conflict (path) where status = 'open' do nothing;
  if found then
    select value #>> '{}' into alert_email from settings where key = 'staff_alert_email';
    perform enqueue_notification('picture_reported', alert_email, null, jsonb_build_object('reason', p_reason));
  end if;
end;
$$;
grant execute on function report_picture(text, text, text) to anon, authenticated;

-- Takes the picture off its car or company and tells the company why.
create function take_down_picture(p_path text, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
declare
  owner_id uuid := picture_subject(p_path);
  what text := 'your company logo';
begin
  if split_part(p_path, '/', 1) = 'vehicles' then
    what := 'a photo of one of your cars';
    update vehicles set photo_paths = array_remove(photo_paths, p_path) where id = picture_subject(p_path)
    returning operator_id into owner_id;
  else
    update operators set logo_path = null where id = owner_id and logo_path = p_path;
  end if;
  perform enqueue_notification(
    'picture_removed', company_email(owner_id), null, jsonb_build_object('what', what, 'reason', p_reason));
end;
$$;
revoke execute on function take_down_picture(text, text) from public, anon, authenticated;

-- Gives back the path of a removed picture, whose file the API then deletes; nothing when it was kept.
create function decide_picture_report(p_report_id uuid, p_remove boolean) returns text
language plpgsql security definer set search_path = public as $$
declare
  report picture_reports;
begin
  if not is_admin() then
    raise exception 'FORBIDDEN' using errcode = 'P0001';
  end if;
  select * into report from picture_reports where id = p_report_id and status = 'open' for update;
  if report.id is null then
    raise exception 'NOT_FOUND' using errcode = 'P0001';
  end if;
  if p_remove then
    perform take_down_picture(report.path, report.reason);
  end if;
  update picture_reports
  set status = case when p_remove then 'removed' else 'kept' end, decided_by = auth.uid(), decided_at = now()
  where id = report.id;
  return case when p_remove then report.path end;
end;
$$;
revoke execute on function decide_picture_report(uuid, boolean) from public, anon;
grant execute on function decide_picture_report(uuid, boolean) to authenticated;
