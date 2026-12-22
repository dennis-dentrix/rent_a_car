-- Staff answer an enquiry from the app. Each answer is kept as the conversation's record and queued as an email in the
-- same transaction. An enquiry that will not become a booking is closed, so the open list holds only what is waiting.

alter table enquiries add column closed_at timestamptz;

drop index enquiries_open_idx;
create index enquiries_open_idx on enquiries (created_at desc, id desc)
  where converted_booking_id is null and closed_at is null;
create index enquiries_closed_idx on enquiries (created_at desc, id desc) where closed_at is not null;

create table enquiry_replies (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references enquiries (id) on delete cascade,
  author_id uuid not null references profiles (id),
  body text not null check (length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index enquiry_replies_enquiry_idx on enquiry_replies (enquiry_id, created_at);
create index enquiry_replies_author_idx on enquiry_replies (author_id);

select ensure_rls_enabled();
select add_staff_read_policy('enquiry_replies');
create policy enquiry_replies_staff_write on enquiry_replies for insert to authenticated
  with check ((select is_staff()) and author_id = (select auth.uid()));

-- The person's own answer to this email goes to the team address, when one is set.
create function queue_enquiry_reply_email() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  asked enquiries := (select enquiries from enquiries where id = new.enquiry_id);
  team_email text := (select value #>> '{}' from settings where key = 'staff_alert_email');
begin
  if coalesce(trim(asked.email), '') = '' then
    raise exception 'VALIDATION_FAILED' using errcode = 'P0001';
  end if;
  perform enqueue_notification('enquiry_reply', asked.email, null,
    jsonb_build_object('reply', new.body, 'question', asked.message, 'reply_to', team_email));
  return new;
end;
$$;
create trigger enquiry_replies_email after insert on enquiry_replies
  for each row execute function queue_enquiry_reply_email();
