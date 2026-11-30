-- A booking sent twice (a retry after a slow answer, a second tab) is one booking: a renter holds at most one live
-- booking or request for a car and times. Existing duplicates must be declined or cancelled before this applies.
create unique index bookings_one_per_trip_idx on bookings (customer_id, vehicle_id, start_at, end_at)
  where status in ('requested', 'confirmed');
