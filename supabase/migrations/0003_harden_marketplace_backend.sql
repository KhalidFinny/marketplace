-- Tighten marketplace privileges, RLS, storage and browse search

begin;

create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

alter table public.listings
  add constraint listings_location_valid check (char_length(btrim(location)) between 1 and 120),
  add constraint listings_image_url_valid check (
    image_url ~ '^/mockup/listings/[a-z0-9-]+\.jpg$'
    or image_url ~ '^https://[a-z0-9-]+\.supabase\.co/storage/v1/object/public/listing-images/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$'
  );

drop policy if exists "listings are public to read" on public.listings;
create policy "listings are public to read"
on public.listings for select
to anon, authenticated
using (true);

drop policy if exists "anyone can create a listing" on public.listings;
create policy "anyone can create a listing"
on public.listings for insert
to anon, authenticated
with check (location = 'Palo Alto, CA');

drop policy if exists "anyone can send a message" on public.messages;
create policy "anyone can send a message"
on public.messages for insert
to anon, authenticated
with check (
  exists (
    select 1
    from public.listings l
    where l.id = messages.listing_id
      and l.seller_email = messages.seller_email
  )
);

revoke all on table public.listings from public, anon, authenticated;
grant select on table public.listings to anon, authenticated;
grant insert (title, description, price, category, seller_email, image_url)
  on table public.listings to anon, authenticated;

revoke all on table public.messages from public, anon, authenticated;
grant insert (listing_id, buyer_email, seller_email, message)
  on table public.messages to anon, authenticated;

create or replace function public.browse_listings(
  p_category text default null,
  p_query text default null
)
returns setof public.listings
language sql
stable
set search_path = ''
as $$
  with input as (
    select nullif(left(btrim(coalesce(p_query, '')), 100), '') as q
  ),
  pattern as (
    select
      q is null as no_query,
      case
        when q is null then null
        else '%' || replace(replace(replace(q, '\', '\\'), '%', '\%'), '_', '\_') || '%'
      end as like_pattern
    from input
  )
  select l.*
  from public.listings l
  cross join pattern p
  where (p_category is null or l.category = p_category)
    and (
      p.no_query
      or l.title ilike p.like_pattern escape '\'
      or l.description ilike p.like_pattern escape '\'
    )
  order by l.created_at desc;
$$;

revoke all on function public.browse_listings(text, text) from public;
grant execute on function public.browse_listings(text, text) to anon, authenticated, service_role;

update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg']::text[]
where id = 'listing-images';

drop policy if exists "anyone can upload listing images" on storage.objects;
create policy "anyone can upload listing images"
on storage.objects for insert
to anon, authenticated
with check (
  bucket_id = 'listing-images'
  and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$'
);

commit;
