-- Add price/location/sort filters and seed location variety

begin;

update public.listings as l
set location = v.location
from (
  values
    ('Orange Bike for sale', 'wei.g@example.com', 'Palo Alto, CA'),
    ('Canon DSLR with two lenses', 'maya.r@example.com', 'Menlo Park, CA'),
    ('MacBook Pro 13 inch, 256GB', 'daniel.k@example.com', 'Palo Alto, CA'),
    ('Wireless over-ear headphones', 'priya.s@example.com', 'Mountain View, CA'),
    ('Green velvet sofa', 'nora.b@example.com', 'Redwood City, CA'),
    ('Acoustic guitar with gig bag', 'omar.h@example.com', 'Menlo Park, CA'),
    ('Succulent in ceramic pot', 'lena.m@example.com', 'Palo Alto, CA'),
    ('Nike running shoes, size 10', 'alex.t@example.com', 'Mountain View, CA'),
    ('Black floor lamp', 'jules.w@example.com', 'Redwood City, CA'),
    ('Cream accent chair', 'sofia.p@example.com', 'Palo Alto, CA'),
    ('2016 Ford Mustang GT', 'marc.d@example.com', 'Menlo Park, CA'),
    ('Office desk and chair set', 'tessa.l@example.com', 'Mountain View, CA')
) as v(title, seller_email, location)
where l.title = v.title
  and l.seller_email = v.seller_email;

drop function if exists public.browse_listings(text, text);

create or replace function public.browse_listings(
  p_category text default null,
  p_query text default null,
  p_min_price numeric default null,
  p_max_price numeric default null,
  p_location text default null,
  p_sort text default 'newest'
)
returns setof public.listings
language sql
stable
set search_path = ''
as $$
  with input as (
    select
      nullif(left(btrim(coalesce(p_query, '')), 100), '') as q,
      nullif(left(btrim(coalesce(p_category, '')), 80), '') as category,
      nullif(left(btrim(coalesce(p_location, '')), 120), '') as location,
      case when p_min_price is not null and p_min_price >= 0 then p_min_price end as min_price,
      case when p_max_price is not null and p_max_price >= 0 then p_max_price end as max_price,
      case lower(coalesce(p_sort, 'newest'))
        when 'price_asc' then 'price_asc'
        when 'price_desc' then 'price_desc'
        else 'newest'
      end as sort
  ),
  pattern as (
    select
      i.*,
      i.q is null as no_query,
      case
        when i.q is null then null
        else '%' || replace(replace(replace(i.q, '\', '\\'), '%', '\%'), '_', '\_') || '%'
      end as like_pattern
    from input i
  )
  select l.*
  from public.listings l
  cross join pattern p
  where (p.category is null or l.category = p.category)
    and (p.min_price is null or l.price >= p.min_price)
    and (p.max_price is null or l.price <= p.max_price)
    and (p.location is null or l.location = p.location)
    and (
      p.no_query
      or l.title ilike p.like_pattern escape '\'
      or l.description ilike p.like_pattern escape '\'
    )
  order by
    case when p.sort = 'price_asc' then l.price end asc nulls last,
    case when p.sort = 'price_desc' then l.price end desc nulls last,
    l.created_at desc;
$$;

revoke all on function public.browse_listings(text, text, numeric, numeric, text, text) from public;
grant execute on function public.browse_listings(text, text, numeric, numeric, text, text)
  to anon, authenticated, service_role;

create or replace function public.listing_locations()
returns setof text
language sql
stable
set search_path = ''
as $$
  select distinct l.location
  from public.listings l
  order by l.location;
$$;

revoke all on function public.listing_locations() from public;
grant execute on function public.listing_locations() to anon, authenticated, service_role;

create index if not exists listings_price_created_at_idx
  on public.listings (price, created_at desc);

commit;
