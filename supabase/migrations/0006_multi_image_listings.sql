-- Support multiple listing photos; image_url remains the cover/primary photo

begin;

create or replace function public.is_valid_listing_image_url(url text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select url is not null and (
    url ~ '^/mockup/listings/[a-z0-9-]+\.jpg$'
    or url ~ '^https://[a-z0-9-]+\.supabase\.co/storage/v1/object/public/listing-images/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$'
  );
$$;

create or replace function public.are_valid_listing_image_urls(urls text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(bool_and(public.is_valid_listing_image_url(item)), true)
  from unnest(urls) as item;
$$;

alter table public.listings
  add column image_urls text[] not null default '{}';

alter table public.listings
  add constraint listings_image_urls_valid check (
    cardinality(image_urls) <= 7
    and public.are_valid_listing_image_urls(image_urls)
  );

grant insert (image_urls) on table public.listings to anon, authenticated;

commit;
