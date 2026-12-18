-- cinematicman store: products, profiles, orders (one per checkout, any number of
-- products — the cart), purchases (entitlements) and
-- the private bucket that holds the LUT files.
--
-- Security model
--   * Browsers use the anon key and can only READ their own rows (RLS).
--   * Orders and purchases are WRITTEN only by Edge Functions (service role),
--     after Razorpay has confirmed the payment. The price always comes from
--     public.products — never from the browser.
--   * LUT files live in a private bucket; a signed download URL can only be
--     created by a signed-in user who owns that product.

-- ---------------------------------------------------------------- products
create table public.products (
  id          text primary key,                       -- slug, matches lib/content.ts
  kind        text not null check (kind in ('lut', 'bundle', 'course')),
  name        text not null,
  price_paise integer not null check (price_paise > 0),
  currency    text not null default 'INR',
  file_path   text,                                   -- object in the "luts" bucket (LUT packs only)
  includes    text[] not null default '{}',           -- bundles: product ids granted with it
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------- profiles
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text,
  full_name  text,
  phone      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- orders
create table public.orders (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references auth.users (id) on delete cascade,
  product_ids         text[] not null check (cardinality(product_ids) > 0),  -- everything in the cart
  amount_paise        integer not null,
  currency            text not null default 'INR',
  status              text not null default 'created' check (status in ('created', 'paid', 'failed')),
  razorpay_order_id   text not null unique,
  razorpay_payment_id text,
  created_at          timestamptz not null default now(),
  paid_at             timestamptz
);
create index orders_user_created_idx on public.orders (user_id, created_at desc);

-- ---------------------------------------------------------------- purchases
create table public.purchases (
  user_id    uuid not null references auth.users (id) on delete cascade,
  product_id text not null references public.products (id),
  order_id   uuid references public.orders (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- ---------------------------------------------------------------- RLS
alter table public.products  enable row level security;
alter table public.profiles  enable row level security;
alter table public.orders    enable row level security;
alter table public.purchases enable row level security;

create policy "Active products are public"
  on public.products for select to anon, authenticated
  using (active);

create policy "Read own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Update own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Users may only edit their name and phone.
revoke update on public.profiles from authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

create policy "Read own orders"
  on public.orders for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Read own purchases"
  on public.purchases for select to authenticated
  using ((select auth.uid()) = user_id);

-- No insert/update/delete policies on orders or purchases: only the service
-- role (Edge Functions) can write them.

-- ---------------------------------------------------------------- triggers
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- storage
insert into storage.buckets (id, name, public)
values ('luts', 'luts', false)
on conflict (id) do nothing;

create policy "Owners can download their LUTs"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'luts'
    and exists (
      select 1
      from public.purchases pu
      join public.products pr on pr.id = pu.product_id
      where pu.user_id = (select auth.uid())
        and pr.file_path = storage.objects.name
    )
  );

-- ---------------------------------------------------------------- seed
-- Prices in paise. Keep in step with the display prices in lib/content.ts.
insert into public.products (id, kind, name, price_paise, file_path, includes) values
  ('himalayan-mist',             'lut',    'Himalayan Mist LUT pack',          74900,  'himalayan-mist.zip', '{}'),
  ('monsoon-noir',               'lut',    'Monsoon Noir LUT pack',            74900,  'monsoon-noir.zip',   '{}'),
  ('amber-reel',                 'lut',    'Amber Reel LUT pack',              89900,  'amber-reel.zip',     '{}'),
  ('storyreel',                  'lut',    'Storyreel LUT pack',               99900,  'storyreel.zip',      '{}'),
  ('complete-collection',        'bundle', 'The cinematicman Collection',          249900, null,
     '{himalayan-mist,monsoon-noir,amber-reel,storyreel}'),
  ('colour-grading',             'course', 'Colour Grading course',            499900, null, '{}'),
  ('cinematography-masterclass', 'course', 'Cinematography Masterclass',       699900, null, '{}'),
  ('lighting-for-cinema',        'course', 'Lighting for Cinema course',       399900, null, '{}'),
  ('visual-storytelling',        'course', 'Visual Storytelling course',       249900, null, '{}')
on conflict (id) do update set
  kind = excluded.kind,
  name = excluded.name,
  price_paise = excluded.price_paise,
  file_path = excluded.file_path,
  includes = excluded.includes;
