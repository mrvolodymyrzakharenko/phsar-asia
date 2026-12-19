-- PHSAR.ASIA portal core. Lives in the shared Supabase project (riverside-restaurant-kohpich, Singapore)
-- under its own prefix: tables in the private "phsar" schema (not exposed to the API),
-- the site talks only to public.phsar_* functions.

create schema if not exists phsar;


-- advertisers: owners, shops, agents, employers. "Verified" belongs to the advertiser.
create table if not exists phsar.sellers (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]{2,40}$'),
  user_id     uuid unique references auth.users(id) on delete set null,
  name        text not null check (char_length(name) between 2 and 80),
  seller_type text not null default 'Owner' check (seller_type in ('Owner','Shop','Agent','Employer')),
  verified_at timestamptz,
  city        text,
  area        text,
  about       text check (char_length(about) <= 2000),
  hours       text check (char_length(hours) <= 80),
  telegram    text check (char_length(telegram) <= 40),
  phone       text check (phone is null or phone ~ '^\+?[0-9]{8,15}$'),
  logo_url    text,
  created_at  timestamptz not null default now()
);

create table if not exists phsar.listings (
  id           bigint generated always as identity primary key,
  code         text not null unique default ('ph-' || substr(md5(random()::text), 1, 8)),
  seller_id    uuid not null references phsar.sellers(id) on delete cascade,
  title        text not null check (char_length(title) between 3 and 140),
  price        numeric(14,2) check (price is null or price >= 0),
  currency     text not null default 'USD' check (currency in ('USD','KHR')),
  price_unit   text check (char_length(price_unit) <= 20),          -- e.g. "/mo"
  category     text not null check (char_length(category) <= 40),
  subcategory  text check (char_length(subcategory) <= 60),
  brand        text check (char_length(brand) <= 60),
  city         text,
  area         text,
  lat          double precision check (lat is null or lat between -90 and 90),
  lng          double precision check (lng is null or lng between -180 and 180),
  description  text check (char_length(description) <= 8000),
  specs        jsonb not null default '[]'::jsonb,                  -- [["Make","Ford"],...]
  photos       text[] not null default '{}',
  status       text not null default 'active' check (status in ('active','sold','hidden')),
  top          boolean not null default false,
  views        integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists phsar_listings_cat_idx on phsar.listings (category, subcategory, brand) where status = 'active';
create index if not exists phsar_listings_seller_idx on phsar.listings (seller_id);
create index if not exists phsar_listings_new_idx on phsar.listings (top desc, created_at desc) where status = 'active';

create table if not exists phsar.favorites (
  user_id    uuid not null references auth.users(id) on delete cascade,
  listing_id bigint not null references phsar.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);
create index if not exists phsar_favorites_listing_idx on phsar.favorites (listing_id);

create table if not exists phsar.reports (
  id         bigint generated always as identity primary key,
  listing_id bigint not null references phsar.listings(id) on delete cascade,
  user_id    uuid references auth.users(id) on delete set null,
  reason     text not null check (char_length(reason) <= 40),
  note       text check (char_length(note) <= 1000),
  created_at timestamptz not null default now()
);
create index if not exists phsar_reports_listing_idx on phsar.reports (listing_id);

create table if not exists phsar.price_alerts (
  id         bigint generated always as identity primary key,
  listing_id bigint not null references phsar.listings(id) on delete cascade,
  telegram   text not null check (char_length(telegram) between 2 and 40),
  created_at timestamptz not null default now(),
  unique (listing_id, telegram)
);

create table if not exists phsar.reviews (
  id         bigint generated always as identity primary key,
  seller_id  uuid not null references phsar.sellers(id) on delete cascade,
  user_id    uuid references auth.users(id) on delete set null,
  author     text check (char_length(author) <= 60),
  rating     smallint not null check (rating between 1 and 5),
  body       text check (char_length(body) <= 1000),
  created_at timestamptz not null default now()
);
create index if not exists phsar_reviews_seller_idx on phsar.reviews (seller_id);

create table if not exists phsar.jobs (
  id          bigint generated always as identity primary key,
  code        text not null unique default ('j-' || substr(md5(random()::text), 1, 8)),
  seller_id   uuid references phsar.sellers(id) on delete cascade,
  title       text not null check (char_length(title) between 3 and 140),
  company     text check (char_length(company) <= 100),
  category    text not null check (char_length(category) <= 40),
  job_type    text check (job_type in ('Full-time','Part-time','Contract','Internship','Freelance')),
  city        text,
  area        text,
  salary_min  integer check (salary_min is null or salary_min >= 0),
  salary_max  integer check (salary_max is null or salary_max >= 0),
  languages   text[] not null default '{}',
  details     jsonb not null default '{}'::jsonb,    -- description, requirements, benefits, permit, start...
  is_example  boolean not null default false,        -- example jobs stay until real ones come in
  status      text not null default 'active' check (status in ('active','closed','hidden')),
  created_at  timestamptz not null default now()
);
create index if not exists phsar_jobs_seller_idx on phsar.jobs (seller_id);
create index if not exists phsar_jobs_cat_idx on phsar.jobs (category) where status = 'active';

create table if not exists phsar.services (
  id          bigint generated always as identity primary key,
  code        text not null unique default ('s-' || substr(md5(random()::text), 1, 8)),
  seller_id   uuid references phsar.sellers(id) on delete cascade,
  title       text not null check (char_length(title) between 3 and 140),
  category    text not null check (char_length(category) <= 40),
  subservice  text check (char_length(subservice) <= 60),
  city        text,
  area        text,
  price_from  numeric(12,2),
  details     jsonb not null default '{}'::jsonb,
  photos      text[] not null default '{}',
  is_example  boolean not null default false,
  status      text not null default 'active' check (status in ('active','hidden')),
  created_at  timestamptz not null default now()
);
create index if not exists phsar_services_seller_idx on phsar.services (seller_id);
create index if not exists phsar_services_cat_idx on phsar.services (category) where status = 'active';

-- RLS on everything; no policies = no direct access. Access only through public.phsar_* functions.
alter table phsar.sellers      enable row level security;
alter table phsar.listings     enable row level security;
alter table phsar.favorites    enable row level security;
alter table phsar.reports      enable row level security;
alter table phsar.price_alerts enable row level security;
alter table phsar.reviews      enable row level security;
alter table phsar.jobs         enable row level security;
alter table phsar.services     enable row level security;



create or replace function phsar.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists phsar_listings_touch on phsar.listings;
create trigger phsar_listings_touch before update on phsar.listings for each row execute function phsar.touch_updated_at();
