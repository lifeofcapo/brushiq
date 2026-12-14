-- Run this once in your Supabase project's SQL editor
-- (Dashboard -> SQL Editor -> New query -> paste -> Run).

create table if not exists public.orders (
  order_number text primary key,
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  items jsonb not null default '[]'::jsonb,
  order_note text,
  email text,
  phone text,
  shipping jsonb,
  amount_total integer not null default 0,
  currency text not null default 'usd',
  stripe_session_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_email_idx on public.orders (email);
create index if not exists orders_stripe_session_idx on public.orders (stripe_session_id);

alter table public.orders enable row level security;

-- Order tracking is intentionally public and doesn't require login: anyone
-- who has (or guesses) an order number can look it up, same as a typical
-- parcel-tracking page. This is also how the "My account" page finds past
-- guest-checkout orders by matching the logged-in user's email.
drop policy if exists "Public can read orders" on public.orders;
create policy "Public can read orders"
  on public.orders
  for select
  using (true);

-- No insert/update/delete policy is defined for the anon/public role on
-- purpose: all writes happen exclusively from the server, through
-- src/lib/supabase-admin.ts, using the service role key, which bypasses
-- RLS entirely. The public anon key can only ever read.
