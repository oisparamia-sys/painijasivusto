-- Notices: private storage, explicit RPC grants, existing administrator membership.
-- Apply as one migration after tools/test-notices.cjs has passed.
begin;
create schema if not exists paini_notices_private;
revoke all on schema paini_notices_private from public;
grant usage on schema paini_notices_private to anon, authenticated;
create table paini_notices_private.notices (
 id uuid primary key,
 revision bigint not null check (revision > 0),
 state text not null check (state in ('draft','published','withdrawn')),
 kind text not null check (kind in ('info','maintenance','outage','update')),
 priority text not null check (priority in ('normal','important','urgent')),
 targets text[] not null,
 translations jsonb not null,
 publish_at timestamptz not null,
 expires_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 created_by uuid not null,
 updated_by uuid not null,
 check (expires_at is null or expires_at > publish_at)
);
create index notices_publication on paini_notices_private.notices(publish_at, expires_at) where state='published';
create table paini_notices_private.history (
 event_id bigint generated always as identity primary key,
 notice_id uuid not null references paini_notices_private.notices(id),
 revision bigint not null,
 action text not null,
 previous jsonb,
 current jsonb not null,
 actor uuid not null,
 happened_at timestamptz not null default now(),
 unique(notice_id,revision)
);
alter table paini_notices_private.notices enable row level security;
alter table paini_notices_private.history enable row level security;
revoke all on all tables in schema paini_notices_private from public, anon, authenticated;
revoke all on all sequences in schema paini_notices_private from public, anon, authenticated;

create function paini_notices_private.require_admin() returns void
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from paini_palaute_private.admin a where a.user_id=auth.uid()) then
  raise exception 'PAINI_FORBIDDEN' using errcode='42501';
 end if;
end $$;
revoke all on function paini_notices_private.require_admin() from public, anon, authenticated;

create function paini_notices_private.audit() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 insert into paini_notices_private.history(notice_id,revision,action,previous,current,actor)
 values(new.id,new.revision,current_setting('paini.notice_action',true),case when tg_op='UPDATE' then to_jsonb(old) else null end,to_jsonb(new),auth.uid());
 return new;
end $$;
revoke all on function paini_notices_private.audit() from public, anon, authenticated;
create trigger notice_audit after insert or update on paini_notices_private.notices for each row execute function paini_notices_private.audit();

create function paini_notices_private.public_feed() returns jsonb
language sql stable security definer set search_path='' set statement_timeout='2s' as $$
 select jsonb_build_object('version',2,'checkedAt',now(),'notices',coalesce(jsonb_agg(n.value order by n.rank desc,n.publish_at desc,n.id),'[]'::jsonb))
 from (select id,publish_at,case priority when 'urgent' then 3 when 'important' then 2 else 1 end rank,
 jsonb_build_object('id',id,'revision',revision,'kind',kind,'priority',priority,'targets',targets,'translations',translations,'publishAt',publish_at,'expiresAt',expires_at) value
 from paini_notices_private.notices where state='published' and publish_at<=now() and (expires_at is null or expires_at>now())) n;
$$;
revoke all on function paini_notices_private.public_feed() from public;
grant execute on function paini_notices_private.public_feed() to anon,authenticated;
create function public.paini_public_notices() returns jsonb
language sql stable security invoker set search_path='' as $$ select paini_notices_private.public_feed(); $$;
revoke all on function public.paini_public_notices() from public;
grant execute on function public.paini_public_notices() to anon,authenticated;

create function paini_notices_private.list_notices(p_offset integer) returns jsonb
language plpgsql stable security definer set search_path='' set statement_timeout='3s' as $$
declare result jsonb;
begin
 perform paini_notices_private.require_admin();
 if p_offset is null or p_offset<0 or p_offset>100000 then raise exception 'PAINI_INVALID' using errcode='22023'; end if;
 select coalesce(jsonb_agg(to_jsonb(n)),'[]'::jsonb) into result from (select * from paini_notices_private.notices order by updated_at desc,id limit 26 offset p_offset) n;
 return result;
end $$;
revoke all on function paini_notices_private.list_notices(integer) from public,anon;
grant execute on function paini_notices_private.list_notices(integer) to authenticated;
create function public.paini_notice_list(p_offset integer default 0) returns jsonb
language sql stable security invoker set search_path='' as $$ select paini_notices_private.list_notices(p_offset); $$;
revoke all on function public.paini_notice_list(integer) from public,anon;
grant execute on function public.paini_notice_list(integer) to authenticated;

create function paini_notices_private.notice_history(p_id uuid,p_offset integer) returns jsonb
language plpgsql stable security definer set search_path='' set statement_timeout='3s' as $$
declare result jsonb;
begin
 perform paini_notices_private.require_admin();
 if p_id is null or p_offset is null or p_offset<0 or p_offset>100000 then raise exception 'PAINI_INVALID' using errcode='22023'; end if;
 select coalesce(jsonb_agg(to_jsonb(h)),'[]'::jsonb) into result from (select * from paini_notices_private.history where notice_id=p_id order by revision desc limit 26 offset p_offset) h;
 return result;
end $$;
revoke all on function paini_notices_private.notice_history(uuid,integer) from public,anon;
grant execute on function paini_notices_private.notice_history(uuid,integer) to authenticated;
create function public.paini_notice_history(p_id uuid,p_offset integer default 0) returns jsonb
language sql stable security invoker set search_path='' as $$ select paini_notices_private.notice_history(p_id,p_offset); $$;
revoke all on function public.paini_notice_history(uuid,integer) from public,anon;
grant execute on function public.paini_notice_history(uuid,integer) to authenticated;

create function paini_notices_private.write_notice(p_id uuid,p_expected_revision bigint,p_action text,p_notice jsonb) returns jsonb
language plpgsql security definer set search_path='' set statement_timeout='4s' as $$
declare old_row paini_notices_private.notices; new_row paini_notices_private.notices;
 lang text; part jsonb; target text; chosen text[]; published timestamptz; expires timestamptz;
begin
 perform paini_notices_private.require_admin();
 if p_id is null or p_expected_revision is null or p_expected_revision<0 or p_action is null or p_action not in ('draft','publish','schedule','update','withdraw') then raise exception 'PAINI_INVALID' using errcode='22023'; end if;
 select * into old_row from paini_notices_private.notices where id=p_id for update;
 if (old_row.id is null and p_expected_revision<>0) or (old_row.id is not null and old_row.revision<>p_expected_revision) then raise exception 'PAINI_NOTICE_CONFLICT' using errcode='40001'; end if;
 if p_action='withdraw' then
  if old_row.id is null then raise exception 'PAINI_INVALID' using errcode='22023'; end if;
  perform set_config('paini.notice_action',p_action,true);
  update paini_notices_private.notices set state='withdrawn',revision=revision+1,updated_at=now(),updated_by=auth.uid() where id=p_id returning * into new_row;
  return to_jsonb(new_row);
 end if;
 if p_notice is null or jsonb_typeof(p_notice)<>'object' or p_notice-'kind'-'priority'-'targets'-'translations'-'publishAt'-'expiresAt'<>'{}'::jsonb then raise exception 'PAINI_INVALID' using errcode='22023'; end if;
 if coalesce(p_notice->>'kind','') not in ('info','maintenance','outage','update') or coalesce(p_notice->>'priority','') not in ('normal','important','urgent') then raise exception 'PAINI_INVALID' using errcode='22023'; end if;
 if jsonb_typeof(p_notice->'translations') is distinct from 'object' or (p_notice->'translations')-'fi'-'en'-'sv'<>'{}'::jsonb or not((p_notice->'translations')?'fi') then raise exception 'PAINI_INVALID' using errcode='22023'; end if;
 foreach lang in array array['fi','en','sv'] loop
  part=p_notice->'translations'->lang;
  if part is not null and (jsonb_typeof(part)<>'object' or part-'title'-'body'<>'{}'::jsonb or jsonb_typeof(part->'title') is distinct from 'string' or jsonb_typeof(part->'body') is distinct from 'string' or length(btrim(part->>'title')) not between 1 and 120 or length(btrim(part->>'body')) not between 1 and 4000) then raise exception 'PAINI_INVALID' using errcode='22023'; end if;
 end loop;
 if jsonb_typeof(p_notice->'targets') is distinct from 'array' or jsonb_array_length(p_notice->'targets') not between 1 and 8 then raise exception 'PAINI_INVALID' using errcode='22023'; end if;
 for part in select value from jsonb_array_elements(p_notice->'targets') loop
  target=part#>>'{}';
  if jsonb_typeof(part)<>'string' or target not in ('all','home','results','bouts','clubs','calendar','kisat','profile') then raise exception 'PAINI_INVALID' using errcode='22023'; end if;
 end loop;
 select array_agg(distinct value) into chosen from jsonb_array_elements_text(p_notice->'targets');
 if 'all'=any(chosen) then chosen=array['all']; end if;
 begin
  published=case when p_action='publish' then now() when p_action='update' then old_row.publish_at else coalesce((p_notice->>'publishAt')::timestamptz,now()) end;
  expires=(p_notice->>'expiresAt')::timestamptz;
 exception when others then raise exception 'PAINI_INVALID_DATE' using errcode='22023'; end;
 if published is null or not isfinite(published) or (expires is not null and not isfinite(expires)) then raise exception 'PAINI_INVALID_DATE' using errcode='22023'; end if;
 if (p_action='update' and (old_row.id is null or old_row.state<>'published')) or (p_action='schedule' and published<=now()) or (expires is not null and (expires<=published or expires<=now())) then raise exception 'PAINI_INVALID_DATE' using errcode='22023'; end if;
 perform set_config('paini.notice_action',p_action,true);
 insert into paini_notices_private.notices(id,revision,state,kind,priority,targets,translations,publish_at,expires_at,created_by,updated_by)
 values(p_id,1,case when p_action='draft' then 'draft' else 'published' end,p_notice->>'kind',p_notice->>'priority',chosen,p_notice->'translations',published,expires,auth.uid(),auth.uid())
 on conflict(id) do update set revision=paini_notices_private.notices.revision+1,state=excluded.state,kind=excluded.kind,priority=excluded.priority,targets=excluded.targets,translations=excluded.translations,publish_at=excluded.publish_at,expires_at=excluded.expires_at,updated_at=now(),updated_by=auth.uid()
 where paini_notices_private.notices.revision=p_expected_revision
 returning * into new_row;
 if not found then raise exception 'PAINI_NOTICE_CONFLICT' using errcode='40001'; end if;
 return to_jsonb(new_row);
end $$;
revoke all on function paini_notices_private.write_notice(uuid,bigint,text,jsonb) from public,anon;
grant execute on function paini_notices_private.write_notice(uuid,bigint,text,jsonb) to authenticated;
create function public.paini_notice_write(p_id uuid,p_expected_revision bigint,p_action text,p_notice jsonb) returns jsonb
language sql security invoker set search_path='' as $$ select paini_notices_private.write_notice(p_id,p_expected_revision,p_action,p_notice); $$;
revoke all on function public.paini_notice_write(uuid,bigint,text,jsonb) from public,anon;
grant execute on function public.paini_notice_write(uuid,bigint,text,jsonb) to authenticated;
commit;
