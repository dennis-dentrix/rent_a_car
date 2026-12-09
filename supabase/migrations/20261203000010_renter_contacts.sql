-- Where a renter lives and whom to call for them, asked when they book a car and shown to the company once the hire is
-- agreed, with the rest of their profile.
alter table profiles
  add column home_address text check (char_length(home_address) <= 300),
  add column emergency_name text check (char_length(emergency_name) <= 120),
  add column emergency_phone text check (char_length(emergency_phone) <= 20);
