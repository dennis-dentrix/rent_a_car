-- The public car list is filtered, ordered by price, and paged by the API, so it is not limited to one page of cars.
create index vehicles_status_price_idx on vehicles (status, daily_rate_kes, id)
  where daily_rate_kes is not null;

-- How many listed cars each type has, and their price range: what the filters offer. With dates, only free cars.
create function car_facets(p_start timestamptz default null, p_end timestamptz default null)
returns table (class_id uuid, cars integer, lowest_kes integer, highest_kes integer)
language sql stable security definer set search_path = public as $$
  select listed.class_id, count(*)::integer, min(listed.daily_rate_kes), max(listed.daily_rate_kes)
  from public_vehicles listed
  where p_start is null or not vehicle_is_booked(listed.id, p_start, p_end)
  group by listed.class_id
$$;
grant execute on function car_facets(timestamptz, timestamptz) to anon, authenticated;
