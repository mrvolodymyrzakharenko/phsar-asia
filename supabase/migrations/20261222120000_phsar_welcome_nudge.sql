-- Welcome nudge (owner, 2026-12-22: "mindenkinek küld el, minden újonnan regisztrált embernek").
-- 5 minutes after a new phsar.asia account is created, if it has no listing yet, the PHSAR bot sends the person
-- (Khmer + English) a welcome with a "Post a listing" button and the $10 boost gift reminder. Only people the bot can
-- reach (accounts linked to a Telegram chat). Once per account. Runs from the existing 2-minute tg_cron job.
alter table phsar.tg_outbox drop constraint if exists tg_outbox_kind_check;
alter table phsar.tg_outbox add constraint tg_outbox_kind_check check (kind in ('new_listing','price_drop','owner_alert','dm'));

create table if not exists phsar.welcome_sent (user_id uuid primary key, tg_id bigint, sent_at timestamptz not null default now());
alter table phsar.welcome_sent enable row level security;

create or replace function phsar.welcome_queue() returns int
language plpgsql security definer set search_path = '' as $$
declare r record; n int := 0; owner bigint;
begin
  select owner_chat into owner from phsar.tg_config where id = 1;
  for r in
    select u.id, t.tg_id from auth.users u join phsar.tg_users t on t.user_id = u.id
    where phsar.is_phsar_user(u.raw_user_meta_data, u.email)
      and u.created_at between now() - interval '3 days' and now() - interval '5 minutes'
      and u.created_at > '2026-12-22 04:00:00+00'          -- from the campaign's sign-in page on
      and not t.blocked and t.tg_id is distinct from owner
      and not exists (select 1 from phsar.welcome_sent w where w.user_id = u.id)
      and not exists (select 1 from phsar.listings l join phsar.sellers s on s.id = l.seller_id where s.user_id = u.id)
  loop
    insert into phsar.welcome_sent (user_id, tg_id) values (r.id, r.tg_id) on conflict do nothing;
    insert into phsar.tg_outbox (kind, listing_id, payload) values ('dm', null, jsonb_build_object(
      'chat', r.tg_id,
      'text', '🎉 <b>សូមស្វាគមន៍មកកាន់ PHSAR.ASIA!</b>' || E'\n' ||
              'ប្រកាសលក់ដំបូងរបស់អ្នកឥឡូវនេះ ហើយទទួលបាន <b>$10 Boost</b> ជាអំណោយ។ ឥតគិតថ្លៃ ចំណាយពេលតែ ១ នាទី។' || E'\n\n' ||
              '🎉 <b>Welcome to PHSAR.ASIA!</b>' || E'\n' ||
              'Post your first ad now and get a <b>$10 boost gift</b>. It is free and takes 1 minute.' || E'\n\n' ||
              '<i>ប្រាក់អំណោយប្រើបានតែសម្រាប់ Boost នៅលើ phsar.asia · Gift credit is for boosting ads on phsar.asia only</i>',
      'rows', jsonb_build_array(
        jsonb_build_array(jsonb_build_array('➕ ប្រកាសលក់ · Post a listing', 'm:post')),
        jsonb_build_array(jsonb_build_array('🌐 Post on the website', 'https://phsar.asia/post')))));
    n := n + 1;
  end loop;
  return n;
exception when others then return n;
end $$;
revoke all on function phsar.welcome_queue() from public, anon, authenticated;

create or replace function phsar.tg_cron() returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from phsar.tg_codes where expires_at < now() - interval '1 day';
  perform phsar.welcome_queue();
  if exists (select 1 from phsar.tg_outbox where done_at is null and tries < 5) then perform phsar.tg_kick(); end if;
end $$;
