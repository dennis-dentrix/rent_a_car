-- Rules that some functions missed. Each change is applied to the function as it stands, so its body is not repeated
-- here; a function that no longer holds the expected text stops the migration instead of being left unfixed.
create function amend_function(p_function regproc, p_from text, p_to text) returns void
language plpgsql set search_path = public, pg_temp as $$
declare
  definition text := pg_get_functiondef(p_function);
begin
  if position(p_from in definition) = 0 then
    raise exception '% does not contain: %', p_function, p_from;
  end if;
  execute replace(definition, p_from, p_to);
end;
$$;

-- A booking takes only a car that renters are shown: never one of a company that is not approved. A price for one car
-- tries that car alone.
select amend_function('create_booking_from_quote',
  'where id = p_vehicle_id and class_id = q.class_id and status = ''active''',
  'where id = p_vehicle_id and class_id = q.class_id and status = ''active'' and vehicle_is_listed(operator_id)');
select amend_function('create_booking_from_quote',
  'and status = ''active'' and (p_vehicle_id is null or id = p_vehicle_id)',
  'and status = ''active'' and vehicle_is_listed(operator_id)
      and id = coalesce(p_vehicle_id, q.vehicle_id, id)');

-- New dates may move a booking to another car of its class, but only one of the same company: the renter agreed to
-- that company's rules.
select amend_function('change_booking_dates',
  'where class_id = b.class_id and status = ''active''',
  'where class_id = b.class_id and status = ''active'' and operator_id is not distinct from b.operator_id');

-- Nothing is paid on a booking the company has not accepted, or has declined.
select amend_function('record_handover_payment',
  'booking.status in (''cancelled'', ''expired'')',
  'booking.status in (''cancelled'', ''expired'', ''requested'', ''declined'')');

-- Two requests sent together wait for each other, so one person cannot start two companies.
select amend_function('register_operator',
  'where id = auth.uid() and deleted_at is null;',
  'where id = auth.uid() and deleted_at is null for update;');

drop function amend_function(regproc, text, text);

-- Dates have as many digits as a phone number. Each is fenced with a character no phone number may contain, so that a
-- stay is not hidden as if it were one; the fences are taken out again at the end.
create or replace function hide_contacts(p_text text) returns text
language sql immutable as $$
  with fenced as (
    select regexp_replace(
      translate(p_text, E'\x01', ''),
      '(?<![0-9])(20[0-9]{2}([-.])[0-9]{1,2}\2[0-9]{1,2}|[0-9]{1,2}([-.])[0-9]{1,2}\3(?:20[0-9]{2}))(?![0-9])',
      E'\x01\\1\x01', 'g') as body
  )
  select translate(
    regexp_replace(
      regexp_replace(body, '[[:alnum:]._%+-]+@[[:alnum:].-]+\.[[:alpha:]]{2,}', '[hidden until booked]', 'g'),
      '\+?[0-9]([ ().-]*[0-9]){8,}', '[hidden until booked]', 'g'),
    E'\x01', '')
  from fenced
$$;
