-- The product is now named Fika (owner, 3 December 2026). Guides are the only stored text that carries the old name.
-- The domain is replaced first, then the name, then the one section anchor that was named after the product.
create function pg_temp.rebranded(content text) returns text
language sql immutable as $$
  select replace(replace(replace(content, 'carvo.co.ke', 'fikahire.com'), 'Carvo', 'Fika'), '"id": "carvo"', '"id": "fika"')
$$;

update public.posts
set title = pg_temp.rebranded(title),
    description = pg_temp.rebranded(description),
    keyword = pg_temp.rebranded(keyword),
    intro = pg_temp.rebranded(intro),
    sections = pg_temp.rebranded(sections::text)::jsonb,
    faq = pg_temp.rebranded(faq::text)::jsonb
where posts::text ilike '%carvo%';
