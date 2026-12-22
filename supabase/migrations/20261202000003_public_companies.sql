-- A page for each rental company (owner, 2 December 2026), so a company's name finds it in a search engine. Only an
-- approved company with a car renters can see is public; a page with no car would be thin and would not be listed.
-- The views read past Row Level Security on purpose, as public_vehicles does: these columns are the whole of what a
-- guest can learn. No phone, email, address, registration number, or KRA PIN is among them.

create view public_company_cars as
  select company.slug as company_slug, car.id as vehicle_id, car.created_at
  from vehicles car
  join operators company on company.id = car.operator_id
  where car.id in (select id from public_vehicles);
grant select on public_company_cars to anon, authenticated;

create view public_companies as
  select company.id, company.business_name, company.slug, company.latitude::double precision as latitude,
    company.longitude::double precision as longitude, company.created_at, count(*)::integer as car_count
  from operators company
  join public_company_cars listed on listed.company_slug = company.slug
  group by company.id;
grant select on public_companies to anon, authenticated;
-- A new view may be written by default; a guest must only read these.
revoke insert, update, delete, truncate on public_company_cars, public_companies from anon, authenticated;

-- The company list is newest first, and a company's cars are found by its address word.
create index operators_list_idx on operators (created_at desc, id desc);
