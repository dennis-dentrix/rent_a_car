-- What a company says about itself, shown on its public page (owner, 2 December 2026): a short text and a logo. The
-- text gives a search engine something about this company and no other. A logo lives under its own company's folder,
-- so one company can never point at another's file.
alter table operators
  add column about text check (char_length(about) between 1 and 1500),
  add column logo_path text check (logo_path is null or logo_path like 'logos/' || id::text || '/%');
grant update (about, logo_path) on operators to authenticated;

-- The company page also shows the services the company offers, in the order the renter sees them elsewhere. The new
-- columns go last, which is the only place a view can add them.
create or replace view public_companies as
  select company.id, company.business_name, company.slug, company.latitude::double precision as latitude,
    company.longitude::double precision as longitude, company.created_at, count(*)::integer as car_count,
    company.about, company.logo_path,
    coalesce((
      select array_agg(offered.service_id order by service.sort_order)
      from operator_services offered
      join services service on service.id = offered.service_id
      where offered.operator_id = company.id
    ), '{}') as services
  from operators company
  join public_company_cars listed on listed.company_slug = company.slug
  group by company.id;
