-- PHSAR.ASIA owner alerts in Telegram (owner, 2026-12-22: "Bot nem jelezte az új fiókot" → "Legyen").
-- The PHSAR bot messages the owner (tg_config.owner_chat – @websupportasia) about:
--   👤 every new phsar.asia account (email / Telegram / Google), 📢 every new listing, 🎁 every $10 boost-gift claim.
-- Jobs go through the existing tg_outbox → phsar-telegram ?a=tick (kind 'owner_alert', text in payload).
-- Google sign-ups can't carry signup_site, so the site sets it right after the first Google sign-in (js/auth.js);
-- the account trigger also fires on that update.

alter table phsar.tg_config add column if not exists owner_chat bigint;
update phsar.tg_config set owner_chat = 8502897153 where id = 1 and owner_chat is null;   -- @websupportasia

alter table phsar.tg_outbox alter column listing_id drop not null;
alter table phsar.tg_outbox drop constraint if exists tg_outbox_kind_check;
alter table phsar.tg_outbox add constraint tg_outbox_kind_check check (kind in ('new_listing','price_drop','owner_alert'));

create or replace function phsar.owner_alert(p_text text, p_url text default null, p_button text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into phsar.tg_outbox (kind, listing_id, payload)
    values ('owner_alert', null, jsonb_strip_nulls(jsonb_build_object('text', p_text, 'url', p_url, 'button', p_button)));
  perform phsar.tg_kick();
exception when others then null;   -- an alert must never block a sign-up or a listing
end $$;
revoke all on function phsar.owner_alert(text, text, text) from public, anon, authenticated;

create or replace function phsar.is_phsar_user(m jsonb, email text) returns boolean
language sql immutable as $$
  select coalesce(m->>'signup_site', '') = 'phsar' or coalesce(email, '') like '%@telegram.phsar.asia'
$$;

-- 👤 new account
create or replace function phsar.alert_new_account() returns trigger
language plpgsql security definer set search_path = '' as $$
declare how text; who text; n int;
begin
  if not phsar.is_phsar_user(new.raw_user_meta_data, new.email) then return new; end if;
  if tg_op = 'UPDATE' and phsar.is_phsar_user(old.raw_user_meta_data, old.email) then return new; end if;
  if tg_op = 'UPDATE' and new.created_at < now() - interval '1 hour' then return new; end if;   -- only fresh sign-ups
  how := case when coalesce(new.email, '') like '%@telegram.phsar.asia' then 'Telegram'
              when coalesce(new.raw_app_meta_data->>'provider', '') = 'google' then 'Google' else 'Email' end;
  who := concat_ws(E'\n',
    nullif(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), ''),
    case when how = 'Telegram' then nullif('@' || coalesce(new.raw_user_meta_data->>'telegram', ''), '@') else new.email end);
  select count(*) into n from auth.users u where phsar.is_phsar_user(u.raw_user_meta_data, u.email);
  perform phsar.owner_alert('👤 <b>New account on phsar.asia</b> – ' || how || E'\n' || coalesce(who, '') ||
    E'\n\nAccounts so far: <b>' || n || '</b>', 'https://phsar.asia/admin', '📊 Admin');
  return new;
exception when others then return new;
end $$;
drop trigger if exists phsar_alert_new_account on auth.users;
create trigger phsar_alert_new_account after insert or update of raw_user_meta_data on auth.users
  for each row execute function phsar.alert_new_account();

-- 📢 new listing
create or replace function phsar.alert_new_listing() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n int; seller text; pr text;
begin
  select coalesce(s.name, '') into seller from phsar.sellers s where s.id = new.seller_id;
  select count(*) into n from phsar.listings where status = 'active';
  pr := case when new.price is null then 'Price on request'
             when new.currency = 'KHR' then '៛' || to_char(new.price, 'FM999,999,999,990')
             else '$' || to_char(new.price, 'FM999,999,990.##') end;
  perform phsar.owner_alert('📢 <b>New listing</b>' || E'\n' || replace(replace(replace(coalesce(new.title,''),'&','&amp;'),'<','&lt;'),'>','&gt;') ||
    E'\n' || pr || ' · ' || coalesce(new.category, '') || coalesce(' · ' || new.city, '') ||
    coalesce(E'\nby ' || nullif(replace(replace(seller,'<','&lt;'),'>','&gt;'), ''), '') ||
    E'\n\nLive ads: <b>' || n || '/50</b>' || case when new.status <> 'active' then ' (this one: ' || new.status || ')' else '' end,
    'https://phsar.asia/listing/?id=' || new.code, '🔎 Open listing');
  return new;
exception when others then return new;
end $$;
drop trigger if exists phsar_alert_new_listing on phsar.listings;
create trigger phsar_alert_new_listing after insert on phsar.listings
  for each row execute function phsar.alert_new_listing();

-- 🎁 $10 gift claimed
create or replace function phsar.alert_gift() returns trigger
language plpgsql security definer set search_path = '' as $$
declare who text;
begin
  select coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', u.email) into who from auth.users u where u.id = new.user_id;
  perform phsar.owner_alert('🎁 <b>$' || to_char(new.amount, 'FM990.##') || ' boost gift claimed</b> – #' || coalesce(new.no::text, '?') || ' of 50' ||
    coalesce(E'\n' || replace(replace(who,'<','&lt;'),'>','&gt;'), ''), 'https://phsar.asia/admin', '📊 Admin');
  return new;
exception when others then return new;
end $$;
drop trigger if exists phsar_alert_gift on phsar.boost_gifts;
create trigger phsar_alert_gift after insert on phsar.boost_gifts
  for each row execute function phsar.alert_gift();
