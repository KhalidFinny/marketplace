-- Marketplace schema: listings, messages, storage bucket, browse RPC

create extension if not exists pg_trgm;

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  title varchar(120) not null,
  description text not null,
  price numeric(10, 2) not null,
  category text not null,
  seller_email varchar(254) not null,
  image_url text not null,
  location varchar(120) not null default 'Palo Alto, CA',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint listings_title_length check (char_length(btrim(title)) between 3 and 120),
  constraint listings_description_length check (char_length(btrim(description)) between 1 and 2000),
  constraint listings_price_range check (price > 0 and price <= 999999.99),
  constraint listings_category_valid check (
    category in (
      'Vehicles',
      'Property Rentals',
      'Apparel',
      'Classifieds',
      'Electronics',
      'Entertainment',
      'Family',
      'Free Stuff',
      'Garden & Outdoor',
      'Hobbies',
      'Home Goods',
      'Home Improvement',
      'Home Sales',
      'Musical Instruments',
      'Office Supplies',
      'Pet Supplies',
      'Sporting Goods',
      'Toys & Games',
      'Buy and sell groups'
    )
  ),
  constraint listings_seller_email_valid check (
    seller_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ),
  constraint listings_image_url_present check (char_length(btrim(image_url)) > 0)
);

create index listings_created_at_idx on public.listings (created_at desc);
create index listings_category_created_at_idx on public.listings (category, created_at desc);
create index listings_title_trgm_idx on public.listings using gin (title gin_trgm_ops);
create index listings_description_trgm_idx on public.listings using gin (description gin_trgm_ops);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  buyer_email varchar(254) not null,
  seller_email varchar(254) not null,
  message text not null,
  created_at timestamptz not null default now(),
  constraint messages_buyer_email_valid check (
    buyer_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ),
  constraint messages_seller_email_valid check (
    seller_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ),
  constraint messages_body_length check (char_length(btrim(message)) between 1 and 2000)
);

create index messages_listing_id_idx on public.messages (listing_id);
create index messages_created_at_idx on public.messages (created_at desc);

create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger listings_set_updated_at
before update on public.listings
for each row execute function public.update_updated_at_column();

alter table public.listings enable row level security;
alter table public.messages enable row level security;

create policy "listings are public to read"
on public.listings for select
using (true);

create policy "anyone can create a listing"
on public.listings for insert
with check (true);

-- Messages are write-only for anonymous visitors: no select policy.
create policy "anyone can send a message"
on public.messages for insert
with check (true);

create or replace function public.browse_listings(p_category text default null, p_query text default null)
returns setof public.listings
language sql
stable
set search_path = ''
as $$
  select l.*
  from public.listings l
  where (p_category is null or l.category = p_category)
    and (
      p_query is null
      or btrim(p_query) = ''
      or l.title ilike '%' || btrim(p_query) || '%'
      or l.description ilike '%' || btrim(p_query) || '%'
    )
  order by l.created_at desc
$$;

grant execute on function public.browse_listings(text, text) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'listing-images',
  'listing-images',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "anyone can upload listing images"
on storage.objects for insert
to anon, authenticated
with check (bucket_id = 'listing-images');

create policy "anyone can view listing images"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'listing-images');
