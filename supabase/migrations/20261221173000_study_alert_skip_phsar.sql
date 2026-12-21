-- The Study portal's "New account" alert (trigger alert_new_account on auth.users, shared Supabase project)
-- fired for PHSAR.ASIA sign-ups too, so the Study bot reported phsar.asia registrations (owner, 2026-12-21).
-- It now skips PHSAR sign-ups the same way it already skips YourHome ones.
CREATE OR REPLACE FUNCTION public.alert_new_account()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare tg boolean := coalesce(new.email, '') like '%@telegram.studyandworkabroad.net'; how text; ref text;
begin
  if coalesce(new.raw_user_meta_data->>'signup_site', '') in ('yourhome', 'phsar') then return new; end if;
  if coalesce(new.email, '') like '%@telegram.phsar.asia' then return new; end if;
  -- Google cannot carry signup_site: a Google sign-up started on yourhome.asia or phsar.asia (newest Google sign-in flow
  -- of the last 15 minutes points back there) is not a Study account – the Study portal's alert skips it.
  if coalesce(new.raw_app_meta_data->>'provider', '') = 'google' then
    select f.referrer into ref from auth.flow_state f
      where f.provider_type = 'google' and f.created_at > now() - interval '15 minutes' and (f.user_id is null or f.user_id = new.id)
      order by f.created_at desc limit 1;
    if coalesce(ref, '') like 'https://yourhome.asia%' or coalesce(ref, '') like 'https://www.yourhome.asia%'
       or coalesce(ref, '') like 'https://phsar.asia%' or coalesce(ref, '') like 'https://www.phsar.asia%' then return new; end if;
  end if;
  how := case when tg then 'Telegram' when coalesce(new.raw_app_meta_data->>'provider', '') = 'google' then 'Google' else 'Email' end;
  insert into admin_alerts(kind, site, title, body, open) values ('account', '',
    '👤 New account – ' || how,
    concat_ws(E'\n', nullif(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), ''),
      case when tg then nullif('@' || coalesce(new.raw_user_meta_data->>'telegram_username', ''), '@') else new.email end),
    'person:u:' || new.id);
  return new;
exception when others then return new;
end $function$;
