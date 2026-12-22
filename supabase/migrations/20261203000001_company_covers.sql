-- The company list shows each company as a profile with photos of its cars (owner, 3 December 2026): the first photo
-- of up to three of its newest listed cars that have one. These are photos a guest already sees on the cars. The view
-- is built on the one before it, so what makes a company public stays written once.
alter view public_companies rename to listed_companies;

create view public_companies as
  select company.*,
    array(
      select car.photo_paths[1]
      from public_company_cars newest
      join public_vehicles car on car.id = newest.vehicle_id
      where newest.company_slug = company.slug and cardinality(car.photo_paths) > 0
      order by newest.created_at desc, newest.vehicle_id desc
      limit 3
    ) as cover_paths
  from listed_companies company;
grant select on public_companies to anon, authenticated;
revoke insert, update, delete, truncate on public_companies from anon, authenticated;
