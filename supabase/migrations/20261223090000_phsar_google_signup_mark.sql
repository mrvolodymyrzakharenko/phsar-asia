-- Google sign-ups from phsar.asia were reported by the Study portal's bot too (owner, 2026-12-23: "megint keveredés van").
-- Since 2026-12-23 phsar.asia signs in with Google directly (grant_type=id_token), so there is no auth.flow_state row whose
-- referrer points to phsar.asia, and the Study alert (public.alert_new_account) could no longer tell the sign-up apart.
-- Fix: phsar.asia/auth/google/ announces the Google e-mail a moment before it swaps the ID token (phsar_google_pending);
-- a BEFORE INSERT trigger on auth.users stamps such a new account signup_site = 'phsar' at once, so the Study alert skips it
-- (it already skips signup_site 'phsar') and the PHSAR owner alert reports it on the insert itself.

create table if not exists phsar.google_pending (email text primary key, at timestamptz not null default now());
alter table phsar.google_pending enable row level security;

create or replace function public.phsar_google_pending(p_email text) returns json
language plpgsql security definer set search_path = '' as $$
begin
  if p_email is null or p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return json_build_object('ok', false); end if;
  delete from phsar.google_pending where at < now() - interval '30 minutes';
  insert into phsar.google_pending (email) values (lower(p_email)) on conflict (email) do update set at = now();
  return json_build_object('ok', true);
end $$;
revoke all on function public.phsar_google_pending(text) from public;
grant execute on function public.phsar_google_pending(text) to anon, authenticated;

create or replace function phsar.mark_google_signup() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(new.raw_user_meta_data->>'signup_site', '') = ''
     and exists (select 1 from phsar.google_pending g where g.email = lower(coalesce(new.email, '')) and g.at > now() - interval '15 minutes') then
    new.raw_user_meta_data := coalesce(new.raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('signup_site', 'phsar');
    delete from phsar.google_pending where email = lower(new.email);
  end if;
  return new;
exception when others then return new;
end $$;
drop trigger if exists phsar_mark_google_signup on auth.users;
create trigger phsar_mark_google_signup before insert on auth.users for each row execute function phsar.mark_google_signup();
