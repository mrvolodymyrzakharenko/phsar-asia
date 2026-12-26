-- Owner, 2026-12-26: most e-mail sign-ups were bots (foreign addresses, never confirmed). From now on:
-- 1) the welcome e-mail goes only to a confirmed address (Telegram and Google accounts are always confirmed);
-- 2) the owner's "New account" alert for an e-mail sign-up comes only when the address is confirmed.
do $$
declare d text;
begin
  select pg_get_functiondef('phsar.welcome_queue()'::regprocedure) into d;
  if position('email_confirmed_at' in d) = 0 then
    d := replace(d, $q$and u.created_at > '2026-12-22 04:00:00+00'$q$,
                    $q$and u.created_at > '2026-12-22 04:00:00+00'
      and (u.email like '%@telegram.phsar.asia' or u.email_confirmed_at is not null)$q$);
    execute d;
  end if;
end $$;

create or replace function phsar.alert_new_account() returns trigger
language plpgsql security definer set search_path = '' as $$
declare how text; who text; n int; confirmed_now boolean;
begin
  if not phsar.is_phsar_user(new.raw_user_meta_data, new.email) then return new; end if;
  how := case when coalesce(new.email, '') like '%@telegram.phsar.asia' then 'Telegram'
              when coalesce(new.raw_app_meta_data->>'provider', '') = 'google' then 'Google' else 'Email' end;
  confirmed_now := tg_op = 'UPDATE' and old.email_confirmed_at is null and new.email_confirmed_at is not null;
  if how = 'Email' then
    if new.email_confirmed_at is null then return new; end if;            -- not confirmed yet: likely a bot
    if tg_op = 'UPDATE' and not confirmed_now and phsar.is_phsar_user(old.raw_user_meta_data, old.email) then return new; end if;
  else
    if tg_op = 'UPDATE' and phsar.is_phsar_user(old.raw_user_meta_data, old.email) then return new; end if;
  end if;
  if tg_op = 'UPDATE' and new.created_at < now() - interval '3 days' then return new; end if;
  who := concat_ws(E'\n',
    nullif(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), ''),
    case when how = 'Telegram' then nullif('@' || coalesce(new.raw_user_meta_data->>'telegram', ''), '@') else new.email end);
  select count(*) into n from auth.users u where phsar.is_phsar_user(u.raw_user_meta_data, u.email)
    and (u.email like '%@telegram.phsar.asia' or u.email_confirmed_at is not null);
  perform phsar.owner_alert('👤 <b>New account on phsar.asia</b> – ' || how || E'\n' || coalesce(who, '') ||
    E'\n\nAccounts so far: <b>' || n || '</b>', 'https://phsar.asia/admin', '📊 Admin');
  return new;
exception when others then return new;
end $$;
drop trigger if exists phsar_alert_new_account on auth.users;
create trigger phsar_alert_new_account after insert or update of raw_user_meta_data, email_confirmed_at on auth.users
  for each row execute function phsar.alert_new_account();

-- welcome e-mails still waiting for an unconfirmed address are dropped
delete from phsar.tg_outbox o where o.kind = 'email' and o.done_at is null
  and exists (select 1 from auth.users u where lower(u.email) = lower(o.payload->>'to') and u.email_confirmed_at is null);
