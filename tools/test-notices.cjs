'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {PGlite}=require('@electric-sql/pglite');
test('notice RPC authorization, publication boundaries, validation, revisions and atomic audit in PostgreSQL',async()=>{
 const db=new PGlite();
 try{
 await db.exec(`create role anon; create role authenticated; create schema auth; create schema paini_palaute_private; create table paini_palaute_private.admin(user_id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid; $$; grant usage on schema auth to anon,authenticated; grant execute on function auth.uid() to anon,authenticated; insert into paini_palaute_private.admin values('00000000-0000-4000-8000-000000000001');`);
 await db.exec(fs.readFileSync(require.resolve('./notices.sql'),'utf8'));
 const id='10000000-0000-4000-8000-000000000001',admin='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002';
 async function as(role,uid,fn){await db.exec('begin');try{await db.exec(`set local role ${role}`);await db.query("select set_config('request.jwt.claim.sub',$1,true)",[uid||'']);const value=await fn();await db.exec('commit');return value;}catch(e){await db.exec('rollback');throw e;}}
 const call=(name,args=[])=>db.query(`select public.${name}(${args.map((_,i)=>'$'+(i+1)).join(',')}) value`,args).then(r=>r.rows[0].value);
 const write=(action,rev,notice={},uuid=id)=>as('authenticated',admin,()=>call('paini_notice_write',[uuid,rev,action,notice]));
 const feed=()=>as('anon','',()=>call('paini_public_notices'));
 const value={kind:'maintenance',priority:'urgent',targets:['all'],translations:{fi:{title:'Huolto',body:'Sisältö <script> ei ole HTML:ää'},en:{title:'Maintenance',body:'Text'},sv:{title:'Underhåll',body:'Text'}}};
 assert.deepEqual((await feed()).notices,[]);
 for(const role of ['anon','authenticated']){
  await assert.rejects(as(role,role==='authenticated'?other:'',()=>call('paini_notice_list',[0])),/permission denied|PAINI_FORBIDDEN/);
  await assert.rejects(as(role,role==='authenticated'?other:'',()=>call('paini_notice_write',[id,0,'publish',value])),/permission denied|PAINI_FORBIDDEN/);
  await assert.rejects(as(role,role==='authenticated'?other:'',()=>db.query('select * from paini_notices_private.notices')),/permission denied/);
  await assert.rejects(as(role,role==='authenticated'?other:'',()=>db.query('select * from paini_notices_private.history')),/permission denied/);
 }
 assert.equal((await write('draft',0,value)).revision,1);assert.equal((await feed()).notices.length,0);
 await assert.rejects(write('publish',0,value),/PAINI_NOTICE_CONFLICT/);
 assert.equal((await write('publish',1,value)).state,'published');
 const publicRow=(await feed()).notices[0];assert.equal(publicRow.translations.fi.title,'Huolto');assert.equal(publicRow.created_by,undefined);assert.equal(publicRow.state,undefined);
 for(const patch of [{translations:{}},{translations:{fi:{title:'',body:'x'}}},{targets:['admin']},{targets:[null]},{kind:'bad'},{priority:'high'},{extra:'secret'},{translations:{fi:{title:'x',body:'x'},xx:{title:'x',body:'x'}}},{expiresAt:'invalid'},{expiresAt:'infinity'},{expiresAt:'2000-01-01'}])await assert.rejects(write('update',2,{...value,...patch}),/PAINI_INVALID/);
 await assert.rejects(write('schedule',2,{...value,publishAt:'infinity'}),/PAINI_INVALID_DATE/);
 assert.equal((await write('update',2,{...value,targets:['bouts']})).revision,3);
 let history=await as('authenticated',admin,()=>call('paini_notice_history',[id,0]));assert.equal(history.length,3);assert.equal(history[0].previous.revision,2);assert.equal(history[0].current.revision,3);
 await db.exec(`create function paini_notices_private.fail_audit() returns trigger language plpgsql as $$ begin raise exception 'SIMULATED_AUDIT_FAILURE'; end $$; create trigger fail_audit before insert on paini_notices_private.history for each row execute function paini_notices_private.fail_audit();`);
 await assert.rejects(write('withdraw',3),/SIMULATED_AUDIT_FAILURE/);assert.equal((await feed()).notices[0].revision,3);
 assert.equal((await as('authenticated',admin,()=>call('paini_notice_history',[id,0]))).length,3);
 await db.exec('drop trigger fail_audit on paini_notices_private.history');
 await write('withdraw',3);assert.equal((await feed()).notices.length,0);
 const future={...value,publishAt:'2099-01-01T10:00:00Z',expiresAt:'2099-01-02T10:00:00Z'};
 await write('schedule',4,future);assert.equal((await feed()).notices.length,0);
 assert.equal((await as('authenticated',admin,()=>call('paini_notice_list',[0])))[0].revision,5);
 await db.exec(`update paini_notices_private.notices set publish_at=now()-interval '2 hours',expires_at=now()-interval '1 hour' where id='${id}';`).catch(e=>{assert.match(e.message,/null value/);});
 // The audit trigger also prevents writes outside an authenticated, recorded action.
 assert.equal((await feed()).notices.length,0);
 await write('publish',5,{...value,expiresAt:'2099-01-02T10:00:00Z'});assert.equal((await feed()).notices.length,1);
 await as('authenticated',admin,async()=>{await db.query("select set_config('paini.notice_action','test_expiry',true)");await db.exec('reset role');await db.query("update paini_notices_private.notices set publish_at=now()-interval '2 hours', expires_at=now()-interval '1 hour',revision=revision+1 where id=$1",[id]);});
 assert.equal((await feed()).notices.length,0);
 }finally{await db.close();}
});
