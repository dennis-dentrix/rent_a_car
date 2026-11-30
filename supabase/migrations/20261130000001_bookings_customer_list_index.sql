-- A renter's bookings are listed newest first, split into upcoming and past.
create index bookings_customer_created_idx on bookings (customer_id, created_at desc, id desc);
