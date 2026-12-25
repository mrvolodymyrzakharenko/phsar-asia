-- Support chat (owner, 2026-12-25: "jelenítsd meg azt hogy mi az üzenet, legyen chat ablak és legyen megnyitható ügyfelenként").
-- One support_requests row = one customer's conversation; every message is in support_messages.
-- /admin?tab=support: customer list + chat window. The owner's answer reaches the customer in the bot (if we know their Telegram),
-- else by email, and always in the chat on phsar.asia/support (private link /support?chat=<token>).
-- Also: robot filter for the support and partner forms, and an owner alert in Telegram for every customer message.

alter table phsar.support_requests add column if not exists token uuid not null default gen_random_uuid();
alter table phsar.support_requests add column if not exists last_at timestamptz not null default now();
alter table phsar.support_requests add column if not exists seen_at timestamptz;          -- when the owner last opened it
create unique index if not exists phsar_support_requests_token on phsar.support_requests (token);
create index if not exists phsar_support_requests_last on phsar.support_requests (last_at desc);

create table if not exists phsar.support_messages (
  id bigint generated always as identity primary key,
  request_id bigint not null references phsar.support_requests(id) on delete cascade,
  sender text not null check (sender in ('customer','admin')),
  body text not null check (char_length(body) between 1 and 3000),
  via text check (via in ('telegram','email')),
  created_at timestamptz not null default now()
);
create index if not exists phsar_support_messages_req on phsar.support_messages (request_id, id);
alter table phsar.support_messages enable row level security;
insert into phsar.support_messages (request_id, sender, body, created_at)
  select r.id, 'customer', r.message, r.created_at from phsar.support_requests r
  where not exists (select 1 from phsar.support_messages m where m.request_id = r.id);

create or replace function phsar.html_esc(t text) returns text language sql immutable set search_path = '' as $$
  select replace(replace(replace(replace(coalesce(t,''),'&','&amp;'),'<','&lt;'),'>','&gt;'),'"','&quot;') $$;

-- robot text: one long Latin "word" whose capitals jump around, e.g. xoIfNloQjmPgPLUKsNSp
create or replace function phsar.looks_robot(t text, min_jumps int) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(trim(t) ~ '^[A-Za-z]{10,}$' and regexp_count(trim(t), '[a-z][A-Z]') >= min_jumps, false) $$;

create or replace function phsar.support_alert(p_id bigint, p_text text, p_new boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare r phsar.support_requests;
begin
  select * into r from phsar.support_requests where id = p_id;
  perform phsar.owner_alert((case when p_new then '💬 <b>New support message</b>' else '💬 <b>Customer answered</b>' end) || E'\n<b>' ||
    phsar.html_esc(r.name) || '</b> · ' || phsar.html_esc(r.contact) || E'\n\n' || phsar.html_esc(left(p_text, 700)),
    'https://phsar.asia/admin?tab=support&c=' || p_id, '💬 Open chat');
exception when others then null;
end $$;

drop function if exists public.phsar_support_send(text,text,text,text,text,text);
create function public.phsar_support_send(
  p_topic text, p_name text, p_contact text, p_message text,
  p_email text default null, p_listing text default null,
  p_token uuid default null, p_trap text default null, p_ms int default null)
returns json language plpgsql security definer set search_path = '' as $$
declare v_topic text := lower(trim(coalesce(p_topic,'')));
        v_name text := left(trim(coalesce(p_name,'')),120);
        v_contact text := left(trim(coalesce(p_contact,'')),120);
        v_msg text := left(trim(coalesce(p_message,'')),3000);
        v_email text := nullif(left(trim(coalesce(p_email,'')),160),'');
        v_listing text := nullif(left(trim(coalesce(p_listing,'')),300),'');
        r phsar.support_requests; fresh boolean := false;
begin
  if v_topic not in ('posting','account','telegram','verify','payments','safety','report','business','other') then v_topic := 'other'; end if;
  if char_length(v_name) < 2 or char_length(v_contact) < 3 or char_length(v_msg) < 5 then
    return json_build_object('ok', false, 'error', 'invalid');
  end if;
  if coalesce(p_trap,'') <> '' or coalesce(p_ms, 99999) < 2500 or phsar.looks_robot(v_msg, 2) or phsar.looks_robot(v_name, 3) then
    return json_build_object('ok', false, 'error', 'robot');
  end if;
  if (select count(*) from phsar.support_messages m join phsar.support_requests q on q.id = m.request_id
      where q.contact = v_contact and m.sender = 'customer' and m.created_at > now() - interval '1 day') >= 8 then
    return json_build_object('ok', false, 'error', 'too_many');
  end if;
  -- the same customer (same private chat link, or the same signed-in account) goes on in the same conversation
  select * into r from phsar.support_requests where token = p_token;
  if r.id is null and auth.uid() is not null then
    select * into r from phsar.support_requests where user_id = auth.uid() order by last_at desc limit 1;
  end if;
  if r.id is null then
    insert into phsar.support_requests(user_id, topic, name, contact, email, listing, message)
      values (auth.uid(), v_topic, v_name, v_contact, v_email, v_listing, v_msg) returning * into r;
    fresh := true;
  else
    if (select count(*) from phsar.support_messages where request_id = r.id and sender = 'customer' and created_at > now() - interval '1 day') >= 40 then
      return json_build_object('ok', false, 'error', 'too_many');
    end if;
    update phsar.support_requests set topic = v_topic, name = v_name, contact = v_contact, email = coalesce(v_email, email),
      listing = coalesce(v_listing, listing), user_id = coalesce(user_id, auth.uid()), last_at = now(),
      status = case when status = 'new' then 'new' else 'open' end where id = r.id;
  end if;
  insert into phsar.support_messages(request_id, sender, body) values (r.id, 'customer', v_msg);
  perform phsar.support_alert(r.id, v_msg, fresh);
  return json_build_object('ok', true, 'token', r.token);
end $$;

-- the customer's side: read and write one's own chat with the private token
create or replace function public.phsar_support_chat(p_token uuid) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('name', r.name, 'messages', (select coalesce(json_agg(json_build_object(
      'id', m.id, 'sender', m.sender, 'body', m.body, 'at', m.created_at) order by m.id), '[]'::json)
      from phsar.support_messages m where m.request_id = r.id))
  from phsar.support_requests r where r.token = p_token $$;

create or replace function public.phsar_support_reply(p_token uuid, p_text text) returns json
language plpgsql security definer set search_path = '' as $$
declare r phsar.support_requests; v text := left(trim(coalesce(p_text,'')),3000);
begin
  select * into r from phsar.support_requests where token = p_token;
  if r.id is null then return json_build_object('ok', false, 'error', 'gone'); end if;
  if v = '' then return json_build_object('ok', false, 'error', 'invalid'); end if;
  if phsar.looks_robot(v, 2) then return json_build_object('ok', false, 'error', 'robot'); end if;
  if (select count(*) from phsar.support_messages where request_id = r.id and sender = 'customer' and created_at > now() - interval '1 day') >= 40 then
    return json_build_object('ok', false, 'error', 'too_many');
  end if;
  insert into phsar.support_messages(request_id, sender, body) values (r.id, 'customer', v);
  update phsar.support_requests set last_at = now(), status = case when status = 'new' then 'new' else 'open' end where id = r.id;
  perform phsar.support_alert(r.id, v, false);
  return json_build_object('ok', true);
end $$;

-- where an answer can be sent: the customer's Telegram (they must have opened our bot), else email
create or replace function phsar.support_reach(r phsar.support_requests) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare t bigint; e text;
begin
  select u.tg_id into t from phsar.tg_users u where not u.blocked and
    (u.user_id = r.user_id or lower(u.username) = lower(regexp_replace(trim(r.contact), '^(https?://)?(t\.me/|@)', '')))
    order by (u.user_id = r.user_id) desc nulls last limit 1;
  if t is not null then return jsonb_build_object('via','telegram','to',t); end if;
  e := nullif(r.email,'');
  if e is null and trim(r.contact) ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' then e := trim(r.contact); end if;
  if e is null then select u.email into e from auth.users u where u.id = r.user_id and u.email not like '%@telegram.phsar.asia'; end if;
  if e ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' then return jsonb_build_object('via','email','to',e); end if;
  return '{}'::jsonb;
end $$;

create or replace function public.phsar_admin_support_list(p_key text, p_q text default null, p_status text default null, p_limit int default 50, p_offset int default 0)
returns json language plpgsql stable security definer set search_path = '' as $$
declare q text := nullif(trim(p_q), ''); j json;
begin
  if not phsar.is_admin(p_key) then raise exception 'not admin' using errcode = '42501'; end if;
  select coalesce(json_agg(x), '[]'::json) into j from (
    select r.id, r.name, r.contact, r.topic, r.status, r.last_at, l.body last, l.sender last_by,
      (select count(*) from phsar.support_messages m where m.request_id = r.id and m.sender = 'customer' and m.created_at > coalesce(r.seen_at, '-infinity')) unread
    from phsar.support_requests r
    left join lateral (select left(m.body,140) body, m.sender from phsar.support_messages m where m.request_id = r.id order by m.id desc limit 1) l on true
    where (p_status is null or r.status = p_status)
      and (q is null or r.name ilike '%'||q||'%' or r.contact ilike '%'||q||'%' or r.email ilike '%'||q||'%'
        or exists (select 1 from phsar.support_messages m where m.request_id = r.id and m.body ilike '%'||q||'%'))
    order by r.last_at desc limit least(greatest(p_limit,1),200) offset greatest(p_offset,0)) x;
  return j;
end $$;

create or replace function public.phsar_admin_support_chat(p_key text, p_id bigint) returns json
language plpgsql security definer set search_path = '' as $$
declare r phsar.support_requests;
begin
  if not phsar.is_admin(p_key) then raise exception 'not admin' using errcode = '42501'; end if;
  update phsar.support_requests set seen_at = now() where id = p_id returning * into r;
  if r.id is null then return null; end if;
  return json_build_object('id', r.id, 'name', r.name, 'contact', r.contact, 'email', r.email, 'topic', r.topic, 'listing', r.listing,
    'status', r.status, 'created_at', r.created_at, 'via', phsar.support_reach(r)->>'via',
    'messages', (select coalesce(json_agg(json_build_object('id', m.id, 'sender', m.sender, 'body', m.body, 'via', m.via, 'at', m.created_at) order by m.id), '[]'::json)
      from phsar.support_messages m where m.request_id = r.id));
end $$;

create or replace function public.phsar_admin_support_send(p_key text, p_id bigint, p_text text) returns json
language plpgsql security definer set search_path = '' as $$
declare r phsar.support_requests; v text := left(trim(coalesce(p_text,'')),3000); w jsonb; u text;
begin
  if not phsar.is_admin(p_key) then raise exception 'not admin' using errcode = '42501'; end if;
  select * into r from phsar.support_requests where id = p_id;
  if r.id is null or v = '' then raise exception 'nothing to send'; end if;
  w := phsar.support_reach(r); u := 'https://phsar.asia/support?chat=' || r.token;
  insert into phsar.support_messages(request_id, sender, body, via) values (r.id, 'admin', v, w->>'via');
  update phsar.support_requests set last_at = now(), seen_at = now(), status = 'answered' where id = r.id;
  if w->>'via' = 'telegram' then
    insert into phsar.tg_outbox(kind, listing_id, payload) values ('dm', null, jsonb_build_object('chat', (w->>'to')::bigint,
      'text', '💬 <b>ជំនួយ PHSAR.ASIA · Support</b>' || E'\n\n' || phsar.html_esc(v),
      'rows', jsonb_build_array(jsonb_build_array(jsonb_build_array('↩️ ឆ្លើយតប · Answer', u)))));
    perform phsar.tg_kick();
  elsif w->>'via' = 'email' then
    insert into phsar.tg_outbox(kind, listing_id, payload) values ('email', null, jsonb_build_object('to', w->>'to',
      'subject', 'ចម្លើយពី PHSAR.ASIA · Answer from PHSAR.ASIA support',
      'text', v || E'\n\nឆ្លើយតប · Answer: ' || u,
      'html', '<!doctype html><html><body style="margin:0;background:#f2f5fb;font-family:Arial,Helvetica,sans-serif;color:#0f2470"><table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0"><tr><td align="center"><table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#fff;border-radius:16px;overflow:hidden">'
        || '<tr><td style="background:#e3201b;padding:18px 28px;color:#fff;font-size:20px;font-weight:bold">PHSAR.ASIA</td></tr>'
        || '<tr><td style="padding:24px 28px;font-size:16px;line-height:1.6">' || replace(phsar.html_esc(v), E'\n', '<br>') || '</td></tr>'
        || '<tr><td align="center" style="padding:0 28px 26px"><a href="' || u || '" style="display:inline-block;background:#e3201b;color:#fff;text-decoration:none;font-weight:bold;font-size:16px;padding:13px 30px;border-radius:999px">ឆ្លើយតប · Answer</a></td></tr>'
        || '</table></td></tr></table></body></html>'));
    perform phsar.tg_kick();
  end if;
  return json_build_object('ok', true, 'via', w->>'via');
end $$;

create or replace function public.phsar_admin_support_delete(p_key text, p_id bigint) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not phsar.is_admin(p_key) then raise exception 'not admin' using errcode = '42501'; end if;
  delete from phsar.support_requests where id = p_id;
  return found;
end $$;

-- partner form: the same robot text filter
create or replace function phsar.partner_robot_check() returns trigger language plpgsql set search_path = '' as $$
begin
  if phsar.looks_robot(new.message, 2) or phsar.looks_robot(new.name, 3) then raise exception 'robot'; end if;
  return new;
end $$;
drop trigger if exists phsar_partner_robot on phsar.partner_requests;
create trigger phsar_partner_robot before insert on phsar.partner_requests for each row execute function phsar.partner_robot_check();

revoke all on function phsar.html_esc(text), phsar.looks_robot(text,int), phsar.support_alert(bigint,text,boolean), phsar.support_reach(phsar.support_requests), phsar.partner_robot_check() from public, anon, authenticated;
revoke all on function public.phsar_support_send(text,text,text,text,text,text,uuid,text,int), public.phsar_support_chat(uuid), public.phsar_support_reply(uuid,text),
  public.phsar_admin_support_list(text,text,text,int,int), public.phsar_admin_support_chat(text,bigint), public.phsar_admin_support_send(text,bigint,text), public.phsar_admin_support_delete(text,bigint) from public;
grant execute on function public.phsar_support_send(text,text,text,text,text,text,uuid,text,int), public.phsar_support_chat(uuid), public.phsar_support_reply(uuid,text),
  public.phsar_admin_support_list(text,text,text,int,int), public.phsar_admin_support_chat(text,bigint), public.phsar_admin_support_send(text,bigint,text), public.phsar_admin_support_delete(text,bigint) to anon, authenticated;
notify pgrst, 'reload schema';
