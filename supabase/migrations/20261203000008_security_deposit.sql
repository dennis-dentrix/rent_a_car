-- Companies hold a refundable security deposit (owner, 3 December 2026): a share of the booking total with a floor and
-- a ceiling. It is paid to the company at pickup, outside the total. Bookings already made keep what they had.
insert into settings (key, value) values
  ('security_deposit_percent', '40'),
  ('security_deposit_min_kes', '2000'),
  ('security_deposit_max_kes', '30000');
update settings set value = 'true' where key = 'security_deposit_enabled';
