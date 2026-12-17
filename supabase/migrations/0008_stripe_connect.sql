-- Stripe Connect seller accounts, orders, and listing Sold status

begin;

alter table public.listings
  add column status text not null default 'available';

alter table public.listings
  add constraint listings_status_valid check (status in ('available', 'sold'));

create table public.seller_accounts (
  seller_email varchar(254) primary key,
  stripe_account_id text not null unique,
  charges_enabled boolean not null default false,
  details_submitted boolean not null default false,
  onboarding_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint seller_accounts_email_valid check (
    seller_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ),
  constraint seller_accounts_id_valid check (stripe_account_id ~ '^acct_[A-Za-z0-9]+$')
);

create trigger seller_accounts_set_updated_at
before update on public.seller_accounts
for each row execute function public.update_updated_at_column();

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete restrict,
  seller_email varchar(254) not null,
  seller_stripe_account_id text not null,
  stripe_session_id text not null unique,
  stripe_payment_intent_id text,
  buyer_email varchar(254),
  amount_total_cents integer not null check (amount_total_cents > 0),
  platform_fee_cents integer not null check (platform_fee_cents >= 0),
  currency char(3) not null default 'usd',
  status text not null default 'paid',
  created_at timestamptz not null default now(),
  constraint orders_seller_email_valid check (
    seller_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ),
  constraint orders_buyer_email_valid check (
    buyer_email is null or buyer_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  ),
  constraint orders_fee_valid check (platform_fee_cents <= amount_total_cents),
  constraint orders_status_valid check (status in ('paid')),
  constraint orders_stripe_account_valid check (seller_stripe_account_id ~ '^acct_[A-Za-z0-9]+$')
);

create index orders_listing_id_idx on public.orders (listing_id);
create index orders_seller_email_idx on public.orders (seller_email);
create index orders_created_at_idx on public.orders (created_at desc);

alter table public.seller_accounts enable row level security;
alter table public.orders enable row level security;

revoke all on table public.seller_accounts from public, anon, authenticated;
revoke all on table public.orders from public, anon, authenticated;
grant all on table public.seller_accounts to service_role;
grant all on table public.orders to service_role;

commit;
