-- Apply once in the existing Supabase project, after privacy information is ready.
-- Aggregate view counts only: no visitor IDs, names, URLs, searches, IPs or cookies.
begin;
create table if not exists public.paini_daily_views (
 day date not null,
 view text not null check (view in ('home','results','bouts','clubs','calendar','kisat','profile')),
 views bigint not null default 0 check (views >= 0),
 primary key (day,view)
);
alter table public.paini_daily_views enable row level security;
revoke all on public.paini_daily_views from anon, authenticated;
create or replace function public.paini_count_view(p_view text) returns void
language plpgsql security definer set search_path = '' set statement_timeout = '2s' as $$
begin
 if p_view not in ('home','results','bouts','clubs','calendar','kisat','profile') or p_view is null then raise exception 'Invalid view'; end if;
 insert into public.paini_daily_views(day,view,views) values ((now() at time zone 'Europe/Helsinki')::date,p_view,1)
 on conflict (day,view) do update set views=least(public.paini_daily_views.views+1,20000000);
 delete from public.paini_daily_views where day < (now() at time zone 'Europe/Helsinki')::date - 90;
end $$;
revoke all on function public.paini_count_view(text) from public;
grant execute on function public.paini_count_view(text) to anon,authenticated;
create or replace function public.paini_view_stats() returns table(day date,view text,views bigint)
language plpgsql security definer set search_path = '' set statement_timeout = '2s' as $$
begin
 -- Reuse the existing feedback administrator check; no new administrator role.
 -- This raises for users who cannot read feedback in the existing project.
 perform public.paini_list_feedback(0);
 return query select v.day,v.view,v.views from public.paini_daily_views v
 where v.day >= (now() at time zone 'Europe/Helsinki')::date - 90 order by v.day desc,v.views desc;
end $$;
revoke all on function public.paini_view_stats() from public,anon;
grant execute on function public.paini_view_stats() to authenticated;
commit;
