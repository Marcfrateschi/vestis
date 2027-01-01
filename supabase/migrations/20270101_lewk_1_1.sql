-- The Lewk 1.1 migration.
-- Do NOT run this against production while 1.0 build 2 is in App Store review.
-- Apply only after 1.0 is approved and the 1.1 server is ready to enforce limits.

create table if not exists public.ai_usage_daily (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null default ((timezone('utc', now()))::date),
  claude_calls integer not null default 0 check (claude_calls >= 0),
  tryon_calls integer not null default 0 check (tryon_calls >= 0),
  primary key (user_id, usage_date)
);

alter table public.ai_usage_daily enable row level security;

drop policy if exists "ai usage self read" on public.ai_usage_daily;
create policy "ai usage self read" on public.ai_usage_daily
  for select
  to authenticated
  using (auth.uid() = user_id);

create or replace function public.consume_ai_quota(p_user_id uuid, p_kind text, p_limit integer)
returns table (allowed boolean, used integer, daily_limit integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  current_used integer;
  today date := (timezone('utc', now()))::date;
begin
  if p_kind not in ('claude', 'tryon') then
    raise exception 'Unknown quota kind';
  end if;
  if p_limit is null or p_limit < 1 then
    raise exception 'Quota limit must be positive';
  end if;

  insert into public.ai_usage_daily (user_id, usage_date, claude_calls, tryon_calls)
  values (
    p_user_id,
    today,
    case when p_kind = 'claude' then 1 else 0 end,
    case when p_kind = 'tryon' then 1 else 0 end
  )
  on conflict (user_id, usage_date) do update
    set claude_calls = public.ai_usage_daily.claude_calls + case when p_kind = 'claude' then 1 else 0 end,
        tryon_calls = public.ai_usage_daily.tryon_calls + case when p_kind = 'tryon' then 1 else 0 end
    where (p_kind = 'claude' and public.ai_usage_daily.claude_calls < p_limit)
       or (p_kind = 'tryon' and public.ai_usage_daily.tryon_calls < p_limit)
  returning
    case when p_kind = 'claude' then public.ai_usage_daily.claude_calls else public.ai_usage_daily.tryon_calls end
    into current_used;

  if current_used is null then
    select case when p_kind = 'claude' then claude_calls else tryon_calls end
      into current_used
      from public.ai_usage_daily
     where user_id = p_user_id and usage_date = today;
    return query select false, coalesce(current_used, p_limit), p_limit;
    return;
  end if;

  return query select true, current_used, p_limit;
end;
$$;

revoke all on function public.consume_ai_quota(uuid, text, integer) from public, anon, authenticated;
grant execute on function public.consume_ai_quota(uuid, text, integer) to service_role;
