-- Free project, 500 MB per database. Review the limit when changing plan.
create function public.paini_admin_usage() returns jsonb
language plpgsql security definer set search_path = '' set statement_timeout = '3s' as $$
begin
 if not exists (select 1 from paini_palaute_private.admin where user_id=auth.uid()) then
  raise exception 'PAINI_FORBIDDEN' using errcode='42501';
 end if;
 return jsonb_build_array(jsonb_build_object('key','database','used',
 round(pg_database_size(current_database())::numeric / 1000000,3),'limit',500,'at',now()));
end $$;
revoke all on function public.paini_admin_usage() from public, anon, authenticated;
grant execute on function public.paini_admin_usage() to authenticated;
