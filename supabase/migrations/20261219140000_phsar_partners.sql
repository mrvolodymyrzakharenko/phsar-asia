-- PHSAR.ASIA partnership page (/partners): partnership applications (anyone can send one; nobody can read them with the public key).

create table if not exists phsar.partner_requests (
  id         bigint generated always as identity primary key,
  user_id    uuid references auth.users(id) on delete set null,
  kind       text not null check (kind in ('dealer','agency','advertising','referral','community','tech','other')),
  name       text not null check (char_length(name) between 2 and 120),
  company    text check (char_length(company) <= 160),
  contact    text not null check (char_length(contact) between 3 and 120),
  email      text check (char_length(email) <= 160),
  city       text check (char_length(city) <= 80),
  website    text check (char_length(website) <= 300),
  message    text check (char_length(message) <= 2000),
  status     text not null default 'new' check (status in ('new','contacted','active','declined')),
  created_at timestamptz not null default now()
);
create index if not exists phsar_partner_requests_created_idx on phsar.partner_requests (created_at desc);
alter table phsar.partner_requests enable row level security;

create or replace function public.phsar_partner_apply(
  p_kind text, p_name text, p_contact text,
  p_company text default null, p_email text default null, p_city text default null,
  p_website text default null, p_message text default null)
returns json language plpgsql security definer set search_path = '' as $$
declare v_kind text := lower(trim(coalesce(p_kind,'')));
        v_name text := nullif(trim(coalesce(p_name,'')), '');
        v_contact text := nullif(trim(coalesce(p_contact,'')), '');
begin
  if v_kind not in ('dealer','agency','advertising','referral','community','tech','other') then v_kind := 'other'; end if;
  if v_name is null or char_length(v_name) < 2 or v_contact is null or char_length(v_contact) < 3 then
    return json_build_object('ok', false, 'error', 'invalid');
  end if;
  -- simple flood guard: max 5 applications per contact per day
  if (select count(*) from phsar.partner_requests where contact = left(v_contact,120) and created_at > now() - interval '1 day') >= 5 then
    return json_build_object('ok', false, 'error', 'too_many');
  end if;
  insert into phsar.partner_requests(user_id, kind, name, company, contact, email, city, website, message)
  values (auth.uid(), v_kind, left(v_name,120), nullif(left(trim(coalesce(p_company,'')),160),''), left(v_contact,120),
          nullif(left(trim(coalesce(p_email,'')),160),''), nullif(left(trim(coalesce(p_city,'')),80),''),
          nullif(left(trim(coalesce(p_website,'')),300),''), nullif(left(trim(coalesce(p_message,'')),2000),''));
  return json_build_object('ok', true);
end $$;

revoke execute on function public.phsar_partner_apply from public, anon, authenticated;
grant execute on function public.phsar_partner_apply to anon, authenticated;
