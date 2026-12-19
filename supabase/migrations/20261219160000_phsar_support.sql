-- PHSAR.ASIA support page (/support): support requests (anyone can send one; nobody can read them with the public key).

create table if not exists phsar.support_requests (
  id         bigint generated always as identity primary key,
  user_id    uuid references auth.users(id) on delete set null,
  topic      text not null check (topic in ('posting','account','telegram','verify','payments','safety','report','business','other')),
  name       text not null check (char_length(name) between 2 and 120),
  contact    text not null check (char_length(contact) between 3 and 120),
  email      text check (char_length(email) <= 160),
  listing    text check (char_length(listing) <= 300),
  message    text not null check (char_length(message) between 5 and 3000),
  status     text not null default 'new' check (status in ('new','open','answered','closed')),
  created_at timestamptz not null default now()
);
create index if not exists phsar_support_requests_created_idx on phsar.support_requests (created_at desc);
alter table phsar.support_requests enable row level security;

create or replace function public.phsar_support_send(
  p_topic text, p_name text, p_contact text, p_message text,
  p_email text default null, p_listing text default null)
returns json language plpgsql security definer set search_path = '' as $$
declare v_topic text := lower(trim(coalesce(p_topic,'')));
        v_name text := nullif(trim(coalesce(p_name,'')), '');
        v_contact text := nullif(trim(coalesce(p_contact,'')), '');
        v_msg text := nullif(trim(coalesce(p_message,'')), '');
begin
  if v_topic not in ('posting','account','telegram','verify','payments','safety','report','business','other') then v_topic := 'other'; end if;
  if v_name is null or char_length(v_name) < 2 or v_contact is null or char_length(v_contact) < 3
     or v_msg is null or char_length(v_msg) < 5 then
    return json_build_object('ok', false, 'error', 'invalid');
  end if;
  -- simple flood guard: max 8 requests per contact per day
  if (select count(*) from phsar.support_requests where contact = left(v_contact,120) and created_at > now() - interval '1 day') >= 8 then
    return json_build_object('ok', false, 'error', 'too_many');
  end if;
  insert into phsar.support_requests(user_id, topic, name, contact, email, listing, message)
  values (auth.uid(), v_topic, left(v_name,120), left(v_contact,120),
          nullif(left(trim(coalesce(p_email,'')),160),''), nullif(left(trim(coalesce(p_listing,'')),300),''),
          left(v_msg,3000));
  return json_build_object('ok', true);
end $$;

revoke execute on function public.phsar_support_send from public, anon, authenticated;
grant execute on function public.phsar_support_send to anon, authenticated;
