-- $10 boost gift for the first 50 PHSAR.ASIA accounts (owner, 2026-12-21).
-- The gift is handed out the first time a signed-in user opens their /account dashboard,
-- in that order, until 50 gifts exist. The credit can only be spent on boosts on phsar.asia.
create table if not exists phsar.boost_gifts (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  no         int  not null unique check (no between 1 and 50),
  amount     numeric(10,2) not null default 10,
  spent      numeric(10,2) not null default 0,
  created_at timestamptz not null default now()
);
alter table phsar.boost_gifts enable row level security;

-- claim (if still free) and return the signed-in user's gift
create or replace function public.phsar_my_boost_gift()
returns json language plpgsql volatile security definer set search_path = '' as $$
declare g phsar.boost_gifts; n int;
begin
  if auth.uid() is null then return json_build_object('ok', false, 'error', 'login'); end if;
  select * into g from phsar.boost_gifts where user_id = auth.uid();
  if not found then
    perform pg_advisory_xact_lock(hashtext('phsar_boost_gifts'));
    select count(*) into n from phsar.boost_gifts;
    if n < 50 then
      insert into phsar.boost_gifts (user_id, no) values (auth.uid(), n + 1)
      on conflict (user_id) do nothing;
      select * into g from phsar.boost_gifts where user_id = auth.uid();
    end if;
  end if;
  if g.user_id is null then
    return json_build_object('ok', true, 'gift', false, 'left', 0);
  end if;
  return json_build_object('ok', true, 'gift', true, 'no', g.no, 'amount', g.amount,
    'balance', g.amount - g.spent, 'created_at', g.created_at,
    'left', 50 - (select count(*) from phsar.boost_gifts));
end $$;
revoke execute on function public.phsar_my_boost_gift() from public, anon, authenticated;
grant execute on function public.phsar_my_boost_gift() to authenticated;

-- gifts still free (homepage / anyone)
create or replace function public.phsar_boost_gifts_left()
returns int language sql stable security definer set search_path = '' as $$
  select greatest(0, 50 - count(*))::int from phsar.boost_gifts
$$;
grant execute on function public.phsar_boost_gifts_left() to anon, authenticated;
