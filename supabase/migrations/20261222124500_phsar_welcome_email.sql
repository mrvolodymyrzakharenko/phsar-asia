-- Welcome email (owner, 2026-12-22): Google / email sign-ups can't get the bot's Telegram welcome, so 5 minutes after
-- sign-up (no listing yet) they get the same welcome by email from system@phsar.asia (Khmer + English, Post button).
-- Sent by phsar-telegram ?a=tick (outbox kind 'email', Resend). Once per account, from 2026-12-22 04:00 UTC on.
alter table phsar.tg_outbox drop constraint if exists tg_outbox_kind_check;
alter table phsar.tg_outbox add constraint tg_outbox_kind_check check (kind in ('new_listing','price_drop','owner_alert','dm','email'));

create or replace function phsar.welcome_email_html(p_name text) returns text
language sql immutable as $$
select '<!doctype html><html><body style="margin:0;background:#f2f5fb;font-family:Arial,Helvetica,sans-serif;color:#0f2470">'
 || '<table width="100%" cellpadding="0" cellspacing="0" style="background:#f2f5fb;padding:24px 0"><tr><td align="center">'
 || '<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#fff;border-radius:16px;overflow:hidden">'
 || '<tr><td style="background:#e3201b;padding:18px 28px;color:#fff;font-size:20px;font-weight:bold">PHSAR.ASIA</td></tr>'
 || '<tr><td style="padding:26px 28px 6px;font-size:22px;font-weight:bold;line-height:1.5">🎉 សូមស្វាគមន៍មកកាន់ PHSAR.ASIA!</td></tr>'
 || '<tr><td style="padding:0 28px 14px;font-size:16px;line-height:1.7">ប្រកាសលក់ដំបូងរបស់អ្នកឥឡូវនេះ ហើយទទួលបាន <b>$10 Boost</b> ជាអំណោយ។ ឥតគិតថ្លៃ ចំណាយពេលតែ ១ នាទី។</td></tr>'
 || '<tr><td style="padding:0 28px 18px;font-size:15px;line-height:1.6;color:#3b4a78">Hi ' || coalesce(nullif(replace(replace(p_name,'<','&lt;'),'>','&gt;'),''),'there') || ', welcome to PHSAR.ASIA! Post your first ad now and get a <b>$10 boost gift</b>. It is free and takes 1 minute.</td></tr>'
 || '<tr><td align="center" style="padding:6px 28px 24px"><a href="https://phsar.asia/post" style="display:inline-block;background:#e3201b;color:#fff;text-decoration:none;font-weight:bold;font-size:17px;padding:14px 34px;border-radius:999px">➕ ប្រកាសលក់ · Post your ad</a></td></tr>'
 || '<tr><td style="padding:0 28px 22px;font-size:12px;color:#667085;line-height:1.5">ប្រាក់អំណោយប្រើបានតែសម្រាប់ Boost នៅលើ phsar.asia · The gift credit can only be spent on boosting ads on phsar.asia.</td></tr>'
 || '<tr><td style="padding:14px 28px;background:#f9fafb;font-size:12px;color:#98a2b3">© PHSAR.ASIA · <a href="https://phsar.asia" style="color:#98a2b3">phsar.asia</a> · Telegram: <a href="https://t.me/phsarasia_bot" style="color:#98a2b3">@phsarasia_bot</a></td></tr>'
 || '</table></td></tr></table></body></html>'
$$;

create or replace function phsar.welcome_queue() returns int
language plpgsql security definer set search_path = '' as $$
declare r record; n int := 0; owner bigint;
begin
  select owner_chat into owner from phsar.tg_config where id = 1;
  for r in
    select u.id, u.email, coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', '') nm,
           (select t.tg_id from phsar.tg_users t where t.user_id = u.id and not t.blocked limit 1) tg_id
    from auth.users u
    where phsar.is_phsar_user(u.raw_user_meta_data, u.email)
      and u.created_at between now() - interval '3 days' and now() - interval '5 minutes'
      and u.created_at > '2026-12-22 04:00:00+00'
      and not exists (select 1 from phsar.welcome_sent w where w.user_id = u.id)
      and not exists (select 1 from phsar.listings l join phsar.sellers s on s.id = l.seller_id where s.user_id = u.id)
  loop
    if r.tg_id is not null then
      if r.tg_id = owner then continue; end if;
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
    elsif r.email is not null and r.email not like '%@telegram.phsar.asia' then
      insert into phsar.welcome_sent (user_id, tg_id) values (r.id, null) on conflict do nothing;
      insert into phsar.tg_outbox (kind, listing_id, payload) values ('email', null, jsonb_build_object(
        'to', r.email,
        'subject', 'សូមស្វាគមន៍! ប្រកាសលក់ ទទួល $10 Boost · Welcome to PHSAR.ASIA – post your ad, get a $10 boost',
        'html', phsar.welcome_email_html(r.nm),
        'text', 'សូមស្វាគមន៍មកកាន់ PHSAR.ASIA! ប្រកាសលក់ដំបូងរបស់អ្នកឥឡូវនេះ ហើយទទួលបាន $10 Boost ជាអំណោយ។' || E'\n\n' ||
                'Welcome to PHSAR.ASIA! Post your first ad now and get a $10 boost gift. It is free and takes 1 minute.' || E'\n\n' ||
                'https://phsar.asia/post'));
      n := n + 1;
    end if;
  end loop;
  return n;
exception when others then return n;
end $$;
revoke all on function phsar.welcome_queue() from public, anon, authenticated;
