-- PHSAR.ASIA TELEGRAM (owner, 2026-12-21: "be kell kötni minden ami a telegrammal megy").
-- One bot for the whole portal, run by the Supabase edge function "phsar-telegram" (supabase/functions/phsar-telegram):
--   * webhook for the bot (posting a listing from Telegram, My listings, alerts, follow categories, price alerts)
--   * "Continue with Telegram" sign-in and connecting Telegram to an existing account (/account → Telegram alerts)
--   * new listings go to the channel (@phsar_asia) and to the people who follow that category
--   * price drops go to the people who turned on a price alert or saved the listing
-- The bot token is pasted once on /admin (Overview → Telegram bot); it lives only in phsar.tg_config (private schema).

create extension if not exists pg_net;
create extension if not exists pg_cron;

create table if not exists phsar.tg_config (
  id             int primary key default 1 check (id = 1),
  bot_token      text,
  bot_username   text,
  bot_name       text,
  channel        text not null default '@phsar_asia',
  channel_ok     boolean not null default false,
  webhook_secret text not null default encode(extensions.gen_random_bytes(24), 'hex'),
  cron_secret    text not null default encode(extensions.gen_random_bytes(24), 'hex'),
  updated_at     timestamptz not null default now()
);
insert into phsar.tg_config (id) values (1) on conflict do nothing;

-- everybody who has talked to the bot
create table if not exists phsar.tg_users (
  tg_id      bigint primary key,
  user_id    uuid unique references auth.users(id) on delete set null,
  username   text,
  first_name text,
  lang       text,
  state      jsonb not null default '{}'::jsonb,   -- posting draft / waiting for an answer
  follows    text[] not null default '{}',         -- categories: new listings straight to Telegram
  notify     boolean not null default true,        -- price drops + new listings
  blocked    boolean not null default false,       -- the person stopped the bot
  created_at timestamptz not null default now(),
  seen_at    timestamptz not null default now()
);

-- one-time codes for "Continue with Telegram" (login) and "Connect Telegram" (link)
create table if not exists phsar.tg_codes (
  code         text primary key check (code ~ '^[A-Za-z0-9]{20,40}$'),
  kind         text not null check (kind in ('login','link')),
  user_id      uuid references auth.users(id) on delete cascade,
  tg_id        bigint,
  confirmed_at timestamptz,
  used_at      timestamptz,
  created_at   timestamptz not null default now(),
  expires_at   timestamptz not null default now() + interval '15 minutes'
);

-- price alerts can now point straight at a Telegram chat
alter table phsar.price_alerts add column if not exists tg_id bigint;
-- the channel post of a listing (so it is posted once only)
alter table phsar.listings add column if not exists tg_posted_at timestamptz;
alter table phsar.listings add column if not exists tg_message_id bigint;

-- work for the bot: channel posts, follower messages, price drops
create table if not exists phsar.tg_outbox (
  id         bigint generated always as identity primary key,
  kind       text not null check (kind in ('new_listing','price_drop')),
  listing_id bigint not null references phsar.listings(id) on delete cascade,
  payload    jsonb not null default '{}'::jsonb,
  tries      int not null default 0,
  done_at    timestamptz,
  error      text,
  created_at timestamptz not null default now()
);
create unique index if not exists phsar_tg_outbox_once on phsar.tg_outbox (kind, listing_id) where done_at is null;
create index if not exists phsar_tg_outbox_todo on phsar.tg_outbox (id) where done_at is null;

alter table phsar.tg_config enable row level security;
alter table phsar.tg_users  enable row level security;
alter table phsar.tg_codes  enable row level security;
alter table phsar.tg_outbox enable row level security;

-- wake the bot as soon as there is work (pg_net, after commit)
create or replace function phsar.tg_kick() returns void
language plpgsql security definer set search_path = '' as $$
declare c phsar.tg_config;
begin
  select * into c from phsar.tg_config where id = 1;
  if c.bot_token is null then return; end if;
  perform net.http_post(
    url := 'https://uuzevmbfcxtvjuguiygy.supabase.co/functions/v1/phsar-telegram?a=tick',
    headers := jsonb_build_object('Content-Type','application/json','x-phsar-cron', c.cron_secret),
    body := '{}'::jsonb, timeout_milliseconds := 20000);
end $$;

create or replace function phsar.tg_listing_events() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_kick boolean := false;
begin
  if new.status = 'active' and new.tg_posted_at is null
     and (tg_op = 'INSERT' or old.status is distinct from 'active') then
    insert into phsar.tg_outbox (kind, listing_id) values ('new_listing', new.id) on conflict do nothing;
    v_kick := true;
  end if;
  if tg_op = 'UPDATE' and new.status = 'active' and new.price is not null and old.price is not null
     and new.price < old.price and new.currency = old.currency then
    delete from phsar.tg_outbox where kind = 'price_drop' and listing_id = new.id and done_at is null;
    insert into phsar.tg_outbox (kind, listing_id, payload)
    values ('price_drop', new.id, jsonb_build_object('was', old.price, 'now', new.price)) on conflict do nothing;
    v_kick := true;
  end if;
  if v_kick then perform phsar.tg_kick(); end if;
  return new;
end $$;

drop trigger if exists phsar_listings_tg on phsar.listings;
create trigger phsar_listings_tg after insert or update of status, price on phsar.listings
  for each row execute function phsar.tg_listing_events();

-- safety net: retry anything left every 2 minutes
create or replace function phsar.tg_cron() returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from phsar.tg_codes where expires_at < now() - interval '1 day';
  if exists (select 1 from phsar.tg_outbox where done_at is null and tries < 5) then perform phsar.tg_kick(); end if;
end $$;

do $$ begin
  perform cron.unschedule('phsar-telegram-retry') where exists (select 1 from cron.job where jobname = 'phsar-telegram-retry');
  perform cron.schedule('phsar-telegram-retry', '*/2 * * * *', 'select phsar.tg_cron()');
end $$;

-- public: bot username for the site's Telegram links (/tg?start=…)
create or replace function public.phsar_tg_info() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('bot', c.bot_username, 'name', c.bot_name, 'channel', c.channel, 'on', c.bot_token is not null)
  from phsar.tg_config c where c.id = 1
$$;

-- signed-in: is my Telegram connected?
create or replace function public.phsar_my_telegram() returns json
language sql stable security definer set search_path = '' as $$
  select coalesce((select json_build_object('linked', true, 'username', t.username, 'name', t.first_name, 'notify', t.notify, 'follows', t.follows)
                   from phsar.tg_users t where t.user_id = auth.uid()), json_build_object('linked', false))
$$;

-- signed-in: register a "Connect Telegram" code (the site opens t.me/<bot>?start=link_<code> at the same time)
create or replace function public.phsar_tg_link_code(p_code text) returns json
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return json_build_object('ok', false, 'error', 'login'); end if;
  insert into phsar.tg_codes (code, kind, user_id) values (p_code, 'link', auth.uid()) on conflict (code) do nothing;
  return json_build_object('ok', true);
exception when check_violation then return json_build_object('ok', false, 'error', 'invalid');
end $$;

create or replace function public.phsar_tg_unlink() returns json
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return json_build_object('ok', false, 'error', 'login'); end if;
  update phsar.tg_users set user_id = null where user_id = auth.uid();
  delete from phsar.account_alerts where user_id = auth.uid();
  return json_build_object('ok', true);
end $$;

-- anyone: register a sign-in code ("Continue with Telegram")
create or replace function public.phsar_tg_login_code(p_code text) returns json
language plpgsql security definer set search_path = '' as $$
begin
  insert into phsar.tg_codes (code, kind) values (p_code, 'login') on conflict (code) do nothing;
  return json_build_object('ok', true);
exception when check_violation then return json_build_object('ok', false, 'error', 'invalid');
end $$;

revoke execute on function public.phsar_tg_info(), public.phsar_my_telegram(), public.phsar_tg_link_code(text),
  public.phsar_tg_unlink(), public.phsar_tg_login_code(text) from public, anon, authenticated;
grant execute on function public.phsar_tg_info(), public.phsar_tg_login_code(text) to anon, authenticated;
grant execute on function public.phsar_my_telegram(), public.phsar_tg_link_code(text), public.phsar_tg_unlink() to authenticated;
revoke execute on function phsar.tg_kick(), phsar.tg_listing_events(), phsar.tg_cron() from public, anon, authenticated;
