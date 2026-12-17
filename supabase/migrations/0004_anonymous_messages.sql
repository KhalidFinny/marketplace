-- Allow anonymous Message Seller without requiring a buyer email

begin;

alter table public.messages
  alter column buyer_email drop not null;

alter table public.messages
  drop constraint if exists messages_buyer_email_valid;

alter table public.messages
  add constraint messages_buyer_email_valid check (
    buyer_email is null
    or buyer_email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  );

commit;
