'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process'),D=require('./data-candidate.cjs'),M=require('./merge-data-pr.cjs');
function fixture(work){const root=fs.mkdtempSync(path.join(os.tmpdir(),'paini-candidate-'));try{const git=args=>execFileSync('git',args,{cwd:root,stdio:'pipe'}).toString().trim();git(['init','-q']);git(['config','user.name','Test']);git(['config','user.email','test@example.test']);fs.writeFileSync(path.join(root,'.gitignore'),'candidate/\n');fs.writeFileSync(path.join(root,'calendar-data.json'),'{}');git(['add','.']);git(['commit','-qm','baseline']);const result=work(root,git);if(result&&typeof result.then==='function')return result.finally(()=>fs.rmSync(root,{recursive:true,force:true}));fs.rmSync(root,{recursive:true,force:true});return result;}catch(e){fs.rmSync(root,{recursive:true,force:true});throw e;}}
test('the writer accepts only verified data files and refuses changed code and executable data wrappers',()=>fixture(root=>{
 fs.writeFileSync(path.join(root,'calendar-data.json'),'{"events":[]}');const m=D.prepare(root,'candidate','calendar');assert.equal(m.files.length,1);assert.equal(D.inspect(root,path.join(root,'candidate'),'calendar').files.length,1);
 fs.writeFileSync(path.join(root,'candidate/payload/calendar-data.json'),'{}');assert.throws(()=>D.inspect(root,path.join(root,'candidate'),'calendar'),/tarkistussumma/);
 fs.writeFileSync(path.join(root,'script.js'),'malicious');assert.throws(()=>D.prepare(root,'candidate','calendar'),/kiellettyä/);
 assert.equal(D.allowed('.github/workflows/main.yml','results'),false);assert.equal(D.allowed('tietovarasto/lahteet/../../script.js','results'),false);
 assert.equal(D.allowed('tietovarasto/lahteet/'+'a'.repeat(64)+'.gz','results'),true);
}));
test('a source job cannot overwrite later main changes or publish a symlink',()=>fixture((root,git)=>{
 fs.writeFileSync(path.join(root,'calendar-data.json'),'{"events":[]}');D.prepare(root,'candidate','calendar');git(['add','calendar-data.json']);git(['commit','-qm','later state']);assert.throws(()=>D.inspect(root,path.join(root,'candidate'),'calendar'),/Päähaara muuttui/);
 fs.unlinkSync(path.join(root,'calendar-data.json'));fs.symlinkSync(path.join(root,'.gitignore'),path.join(root,'calendar-data.json'));assert.throws(()=>D.prepare(root,'candidate','calendar'),/tiedostoviite/);
}));
test('data PR merging refuses code changes before any merge request is sent',async()=>{
 let merged=false;const revision='a'.repeat(40),github={rest:{pulls:{get:async()=>({data:{state:'open',user:{login:'github-actions[bot]'},base:{ref:'main',repo:{full_name:'owner/repo'}},head:{ref:'auto-results-123',sha:revision,repo:{full_name:'owner/repo'}}}}),merge:async()=>{merged=true;return{data:{merged:true,sha:'b'.repeat(40)}};}}},paginate:async()=>[{filename:'.github/workflows/mobile-tests.yml',status:'modified'}]};
 await assert.rejects(M.merge({github,context:{eventName:'workflow_dispatch',actor:'github-actions[bot]',repo:{owner:'owner',repo:'repo'}},core:{setOutput(){}},number:1,revision}),/kiellettyjä/);assert.equal(merged,false);
});
test('each external Actions dependency is pinned to its verified immutable commit',()=>{
 const lock=JSON.parse(fs.readFileSync('tools/actions-lock.json'));for(const name of fs.readdirSync('.github/workflows').filter(n=>n.endsWith('.yml'))){const text=fs.readFileSync('.github/workflows/'+name,'utf8');for(const m of text.matchAll(/^\s*(?:-\s*)?uses:\s+(actions\/[\w-]+)@([^\s]+)\s+# (v\d+)/gm))assert.equal(m[2],lock.actions[m[1]+'@'+m[3]]);for(const m of text.matchAll(/^\s*(?:-\s*)?uses:\s+([^\s]+)/gm))if(!m[1].startsWith('./')){const [name,sha]=m[1].split('@');if(Object.hasOwn(lock.workflows||{},name))assert.equal(sha,lock.workflows[name]);else assert.match(m[1],/^actions\/[\w-]+@[a-f0-9]{40}$/);}assert.match(text,/\npermissions:\n  contents: read\n/);}
 const mobile=fs.readFileSync('.github/workflows/mobile-tests.yml','utf8');assert.match(mobile,/mobile:\n    permissions:\n      contents: read\n/);assert.match(mobile,/publish:\n    permissions:\n      contents: read\n      pages: write\n      id-token: write/);
});

test('the current authoritative JS data files contain JSON only, with no executable suffix',()=>{
 for(const file of ['data.js','ottelut-data.js']){const raw=fs.readFileSync(file);assert.doesNotThrow(()=>D.validateContent(file,raw));assert.throws(()=>D.validateContent(file,Buffer.concat([raw,Buffer.from('\nthrow Error("injected");')])));}
});

test('the isolated writer pushes only the verified data update in the existing unprotected mode',async()=>fixture(async(root,git)=>{
 const remote=fs.mkdtempSync(path.join(os.tmpdir(),'paini-candidate-remote-'));try{
  git(['init','--bare','-q',remote]);git(['remote','add','origin',remote]);git(['push','origin','HEAD:main']);fs.writeFileSync(path.join(root,'calendar-data.json'),'{"events":[]}');D.prepare(root,'candidate','calendar');git(['checkout','--','calendar-data.json']);const outputs={};
  await D.publish({root,candidate:path.join(root,'candidate'),kind:'calendar',protectedMain:false,context:{runId:500},core:{setOutput:(k,v)=>outputs[k]=v}});
  assert.equal(git(['show','origin/main:calendar-data.json']),'{"events":[]}');assert.equal(outputs.pull_request,'');assert.match(outputs.revision,/^[a-f0-9]{40}$/);
 }finally{fs.rmSync(remote,{recursive:true,force:true});}
}));
test('protected mode creates a data PR and dispatches its tests without pushing main',async()=>fixture(async(root,git)=>{
 const remote=fs.mkdtempSync(path.join(os.tmpdir(),'paini-candidate-pr-'));try{
  git(['init','--bare','-q',remote]);git(['remote','add','origin',remote]);git(['push','origin','HEAD:main']);const baseline=git(['rev-parse','HEAD']);fs.writeFileSync(path.join(root,'calendar-data.json'),'{"events":[]}');D.prepare(root,'candidate','calendar');git(['checkout','--','calendar-data.json']);const outputs={},calls=[];
  const github={rest:{pulls:{create:async args=>{calls.push(args);return {data:{number:7}};}},actions:{createWorkflowDispatch:async args=>calls.push(args)}}};
  await D.publish({github,root,candidate:path.join(root,'candidate'),kind:'calendar',protectedMain:true,attempt:1,context:{runId:500,repo:{owner:'owner',repo:'repo'}},core:{setOutput:(k,v)=>outputs[k]=v}});
  assert.equal(git(['rev-parse','origin/main']),baseline);assert.equal(outputs.pull_request,'7');assert.equal(calls[0].head,'auto-calendar-500');assert.equal(calls[1].workflow_id,'mobile-tests.yml');assert.equal(calls[1].inputs.revision,outputs.revision);assert.equal(calls[1].inputs.auto_pr,'7');
 }finally{fs.rmSync(remote,{recursive:true,force:true});}
}));

function mergeFixture(){
 const revision='a'.repeat(40),merged='b'.repeat(40),calls={merge:0,wait:0,dispatch:0,get:0,status:[]};
 const pr={state:'open',user:{login:'github-actions[bot]'},base:{ref:'main',repo:{full_name:'owner/repo'}},head:{ref:'auto-results-123',sha:revision,repo:{full_name:'owner/repo'}}};
 const github={rest:{pulls:{get:async()=>{calls.get++;return{data:structuredClone(pr)}},merge:async()=>{calls.merge++;return{data:{merged:true,sha:merged}}}},git:{getCommit:async()=>({data:{tree:{sha:'same-tested-tree'}}}),getRef:async()=>({data:{object:{sha:'d'.repeat(40)}}})},repos:{compareCommitsWithBasehead:async()=>({data:{status:'ahead'}}),createCommitStatus:async args=>calls.status.push(args)},actions:{createWorkflowDispatch:async()=>{calls.dispatch++},getWorkflowRun:async()=>({data:run}),listJobsForWorkflowRun:()=>{}}},paginate:async method=>method===github.rest.actions.listJobsForWorkflowRun?[job]:[{filename:'tietovarasto/index.json',status:'modified'}]};
 const run={event:'workflow_dispatch',path:'.github/workflows/mobile-tests.yml',head_sha:revision,head_branch:pr.head.ref,actor:{login:'github-actions[bot]'}},job={run_id:42,head_sha:revision,name:'mobile',status:'completed',conclusion:'success'};
 return{pr,run,job,github,calls,args:{github,context:{eventName:'workflow_dispatch',actor:'github-actions[bot]',runId:42,repo:{owner:'owner',repo:'repo'}},core:{setOutput(){}},number:1,revision,pause:async()=>{calls.wait++},maxAttempts:3}};
}
test('automatic merging waits for a second pending required check without bypassing GitHub',async()=>{
 const f=mergeFixture();f.github.rest.pulls.merge=async args=>{assert.equal(args.sha,f.args.revision);f.calls.merge++;if(f.calls.merge<3)throw Object.assign(Error('Required status check "mobile" is in progress.'),{status:405});return{data:{merged:true,sha:'b'.repeat(40)}}};
 await M.merge(f.args);assert.equal(f.calls.wait,2);assert.equal(f.calls.merge,3);assert.equal(f.calls.dispatch,1);
});
test('a verified mobile result waits for GitHub required-status propagation',async()=>{
 const f=mergeFixture();f.github.rest.pulls.merge=async()=>{f.calls.merge++;if(f.calls.merge<3)throw Object.assign(Error('Required status check "mobile" is expected.'),{status:405});return{data:{merged:true,sha:'b'.repeat(40)}}};
 await M.merge(f.args);assert.equal(f.calls.status.length,1);assert.equal(f.calls.wait,2);assert.equal(f.calls.merge,3);assert.equal(f.calls.dispatch,1);
});
test('a missing required mobile result has a bounded wait and never deploys',async()=>{
 const f=mergeFixture();f.github.rest.pulls.merge=async()=>{f.calls.merge++;throw Object.assign(Error('Required status check "mobile" is expected.'),{status:405})};
 await assert.rejects(M.merge(f.args),/is expected/);assert.equal(f.calls.merge,3);assert.equal(f.calls.wait,2);assert.equal(f.calls.dispatch,0);
});
test('rerun branch names undergo the same exact test validation',async()=>{
 const f=mergeFixture();f.pr.head.ref='auto-results-123-r2';f.run.head_branch=f.pr.head.ref;await M.merge(f.args);assert.equal(f.calls.merge,1);assert.equal(f.calls.status.length,1);
});
test('a changed PR head stops a waiting automatic merge',async()=>{
 const f=mergeFixture();f.github.rest.pulls.merge=async()=>{f.calls.merge++;throw Object.assign(Error('Required status check "mobile" is in progress.'),{status:405})};f.args.pause=async()=>{f.calls.wait++;f.pr.head.sha='c'.repeat(40)};
 await assert.rejects(M.merge(f.args),/muuttui testien/);assert.equal(f.calls.merge,1);assert.equal(f.calls.dispatch,0);
});
test('failed checks and unrelated protection errors are never retried or bypassed',async()=>{
 const f=mergeFixture();f.github.rest.pulls.merge=async()=>{f.calls.merge++;throw Object.assign(Error('Required status check "mobile" is failing.'),{status:405})};
 await assert.rejects(M.merge(f.args),/is failing/);assert.equal(f.calls.merge,1);assert.equal(f.calls.wait,0);assert.equal(f.calls.dispatch,0);
});


test('automatic data merging reports only the independently verified full test result on the exact revision',async()=>{
 const f=mergeFixture();await M.merge(f.args);assert.equal(f.calls.status.length,1);assert.deepEqual(f.calls.status[0],{owner:'owner',repo:'repo',sha:f.args.revision,state:'success',context:'mobile',description:'Aineiston ja puhelinselainten pakolliset testit onnistuivat',target_url:'https://github.com/owner/repo/actions/runs/42'});assert.equal(f.calls.merge,1);
});
test('failed, unfinished, foreign or mismatched test runs can never attest a passing data revision',async()=>{
 const mutations=[f=>f.job.conclusion='failure',f=>f.job.status='in_progress',f=>f.job.head_sha='c'.repeat(40),f=>f.job.run_id=99,f=>f.run.head_sha='c'.repeat(40),f=>f.run.head_branch='main',f=>f.run.event='push',f=>f.run.actor.login='other',f=>f.run.path='.github/workflows/other.yml',f=>delete f.args.context.runId];
 for(const change of mutations){const f=mergeFixture();change(f);await assert.rejects(M.merge(f.args),/Testiajo|testiajo|Testiajon/);assert.equal(f.calls.status.length,0);assert.equal(f.calls.merge,0);}
});


test('every reusable workflow caller supplies all permissions requested by its called jobs',()=>{
 const folder='.github/workflows',docs=new Map(fs.readdirSync(folder).filter(n=>n.endsWith('.yml')).map(n=>['./'+folder+'/'+n,fs.readFileSync(folder+'/'+n,'utf8')])),rank={none:0,read:1,write:2};
 function permissions(text,indent){const lines=text.match(new RegExp('^'+' '.repeat(indent)+'permissions:\n((?:^'+' '.repeat(indent+2)+'[a-z-]+: (?:read|write|none)\n)+)','m'))?.[1]||'';return Object.fromEntries([...lines.matchAll(/([a-z-]+): (read|write|none)/g)].map(m=>[m[1],m[2]]));}
 function jobs(text){assert.ok(text.includes('\njobs:\n'));return text.split('\njobs:\n')[1].split(/(?=^  [A-Za-z_][\w-]*:[ \t]*$)/m).filter(s=>s.trim());}
 function validate(docs){for(const [file,text] of docs)for(const job of jobs(text)){
  const raw=job.match(/^    uses: ([^\s]+)[ \t]*$/m)?.[1],target=raw?.startsWith('./')?raw:raw?.startsWith('oisparamia-sys/painijasivusto/.github/workflows/persist-data.yml@')?'./.github/workflows/persist-data.yml':null;if(!target)continue;assert.ok(docs.has(target),target);const grant=job.includes('    permissions:')?permissions(job,4):permissions(text,0),child=docs.get(target);
  for(const step of jobs(child)){const request=step.includes('    permissions:')?permissions(step,4):permissions(child,0);for(const [key,value] of Object.entries(request))assert.ok((rank[grant[key]]||0)>=rank[value],`${file}: ${target} requests ${key}: ${value}, caller grants ${grant[key]||'none'}`);}
 }}
 validate(docs);for(const name of ['kilpailuhaku.yml','calendar-scan.yml']){const broken=new Map(docs),key='./'+folder+'/'+name;broken.set(key,broken.get(key).replace(/^      statuses: write\n/m,''));assert.throws(()=>validate(broken),/requests statuses: write/);}
});


test('an accepted merge always dispatches final tests even when its tree cannot be compared to the prior test tree',async()=>{
 const f=mergeFixture();f.github.rest.git.getCommit=async()=>{throw Error('The merged base has a different tree')};await M.merge(f.args);assert.equal(f.calls.merge,1);assert.equal(f.calls.dispatch,1);
});
test('code PRs may replace their old tests but data proposal and main revisions have separate non-cancelling groups',()=>{
 const vm=require('node:vm'),workflow=fs.readFileSync('.github/workflows/mobile-tests.yml','utf8'),template=workflow.match(/^  group: (.+)$/m)[1],cancel=workflow.match(/^  cancel-in-progress: \$\{\{ (.+) \}\}$/m)[1];
 const context=(event,sha,inputs={},actor='owner')=>({inputs,github:{event_name:event,sha,actor,event:event==='pull_request'?{pull_request:{number:42}}:{pull_request:{}}}}),evaluate=context=>({group:template.replace(/\$\{\{ (.*?) \}\}/g,(_,expression)=>vm.runInNewContext(expression,context,{timeout:100})),cancel:vm.runInNewContext(cancel,context,{timeout:100})});
 const old=evaluate(context('pull_request','old')),next=evaluate(context('pull_request','new'));assert.equal(old.group,next.group);assert.equal(next.cancel,true);
 const bot=evaluate(context('pull_request','new',{},'github-actions[bot]')),data=evaluate(context('workflow_dispatch','new',{auto_pr:'42',revision:'new'},'github-actions[bot]')),published=evaluate(context('workflow_dispatch','new',{revision:'new'},'github-actions[bot]'));assert.equal(bot.cancel,false);assert.equal(data.cancel,false);assert.equal(published.cancel,false);assert.notEqual(data.group,bot.group);assert.notEqual(data.group,published.group);assert.notEqual(evaluate(context('push','old')).group,evaluate(context('push','new')).group);
});


test('data-only PR preview exclusions never include executable application or test changes',()=>{
 const workflow=fs.readFileSync('.github/workflows/mobile-tests.yml','utf8');
 const ignored=[...workflow.split('    paths-ignore:\n')[1].split('  workflow_dispatch:')[0].matchAll(/^      - '([^']+)'$/gm)].map(m=>m[1]);
 for(const source of ['index.html','script.js','sw.js','pwa-assets.json','tools/test-review.cjs','.github/workflows/mobile-tests.yml'])assert.ok(!ignored.includes(source)&&!ignored.includes('**'),source);
 for(const file of ['data.js','ottelut-data.js','aineisto-manifest.json','calendar-data.json'])assert.ok(ignored.includes(file));
 const publisher=fs.readFileSync('tools/data-candidate.cjs','utf8');assert.match(publisher,/createWorkflowDispatch/);assert.match(publisher,/auto_pr/);
});

test('rerunning a calendar import preserves the first branch and tests a distinct attempt without force pushing',async()=>fixture(async(root,git)=>{
 const remote=fs.mkdtempSync(path.join(os.tmpdir(),'paini-candidate-rerun-'));
 try{
  git(['init','--bare','-q',remote]);git(['remote','add','origin',remote]);git(['push','origin','HEAD:main']);const baseline=git(['rev-parse','HEAD']),calls=[];
  const github={rest:{pulls:{create:async args=>{calls.push(args);return {data:{number:calls.length}};}},actions:{createWorkflowDispatch:async args=>calls.push(args)}}};
  const revisions=[];
  for(const attempt of [1,2]){
   git(['checkout','--detach',baseline]);fs.writeFileSync(path.join(root,'calendar-data.json'),JSON.stringify({events:[],updatedAt:attempt}));D.prepare(root,'candidate','calendar');git(['checkout','--','calendar-data.json']);const outputs={};
   await D.publish({github,root,candidate:path.join(root,'candidate'),kind:'calendar',protectedMain:true,attempt,context:{runId:500,repo:{owner:'owner',repo:'repo'}},core:{setOutput:(k,v)=>outputs[k]=v}});revisions.push(outputs.revision);
  }
  assert.equal(git(['rev-parse','origin/main']),baseline);assert.equal(git(['rev-parse','origin/auto-calendar-500']),revisions[0]);assert.equal(git(['rev-parse','origin/auto-calendar-500-r2']),revisions[1]);assert.notEqual(revisions[0],revisions[1]);assert.deepEqual(calls.filter(c=>c.head).map(c=>c.head),['auto-calendar-500','auto-calendar-500-r2']);assert.equal(calls.filter(c=>c.workflow_id==='mobile-tests.yml').length,2);
  await assert.rejects(D.publish({protectedMain:true,attempt:0}),/yritystunnus/);
 }finally{fs.rmSync(remote,{recursive:true,force:true});}
}));

test('a stale saved source candidate skips writing and cannot request testing or publication',async()=>fixture(async(root,git)=>{
 fs.writeFileSync(path.join(root,'calendar-data.json'),'{"events":[]}');D.prepare(root,'candidate','calendar');git(['add','calendar-data.json']);git(['commit','-qm','newer main']);const before=git(['rev-parse','HEAD']),outputs={},notices=[];
 const result=await D.publish({root,candidate:path.join(root,'candidate'),kind:'calendar',protectedMain:true,context:{runId:50},core:{notice:v=>notices.push(v),setOutput:(k,v)=>outputs[k]=v}});
 assert.equal(result.stale,true);assert.equal(git(['rev-parse','HEAD']),before);assert.equal(outputs.revision,'');assert.equal(outputs.pull_request,'');assert.equal(outputs.stale,'true');assert.equal(notices.length,1);assert.equal(git(['status','--porcelain']),'');
}));
test('strict main advancement is detected before merging and never bypasses the required check',async()=>{
 const f=mergeFixture(),outputs={};f.github.rest.repos.compareCommitsWithBasehead=async()=>({data:{status:'diverged'}});f.args.core={notice(){},setOutput:(k,v)=>outputs[k]=v};
 const result=await M.merge(f.args);assert.equal(result.stale,true);assert.equal(f.calls.merge,0);assert.equal(f.calls.dispatch,0);assert.equal(outputs.stale,'true');assert.equal(outputs.revision,'');
});
test('main advancing while GitHub registers a required check stops obsolete merge retries',async()=>{
 const f=mergeFixture();let stale=false;f.github.rest.repos.compareCommitsWithBasehead=async()=>({data:{status:stale?'diverged':'ahead'}});f.github.rest.pulls.merge=async()=>{f.calls.merge++;throw Object.assign(Error('Required status check "mobile" is expected.'),{status:405})};f.args.pause=async()=>{stale=true;f.calls.wait++};
 assert.equal((await M.merge(f.args)).stale,true);assert.equal(f.calls.merge,1);assert.equal(f.calls.wait,1);assert.equal(f.calls.dispatch,0);
});
test('a temporary GitHub merge failure rechecks state and retries the same exact head',async()=>{
 const f=mergeFixture();f.github.rest.pulls.merge=async args=>{assert.equal(args.sha,f.args.revision);f.calls.merge++;if(f.calls.merge===1)throw Object.assign(Error('temporary'),{status:500});return{data:{merged:true,sha:'b'.repeat(40)}}};
 await M.merge(f.args);assert.equal(f.calls.merge,2);assert.equal(f.calls.wait,1);assert.equal(f.calls.dispatch,1);
});
test('a lost merge response still dispatches final tests once GitHub confirms the exact PR merged',async()=>{
 const f=mergeFixture();f.github.rest.pulls.merge=async()=>{f.calls.merge++;f.pr.state='closed';f.pr.merged=true;f.pr.merge_commit_sha='b'.repeat(40);throw Object.assign(Error('lost response'),{status:502})};
 await M.merge(f.args);assert.equal(f.calls.merge,1);assert.equal(f.calls.dispatch,1);
});
test('persistent GitHub errors and malformed main references fail closed',async()=>{
 const f=mergeFixture();f.github.rest.pulls.merge=async()=>{f.calls.merge++;throw Object.assign(Error('unavailable'),{status:503})};await assert.rejects(M.merge(f.args),/unavailable/);assert.equal(f.calls.merge,3);assert.equal(f.calls.dispatch,0);
 const g=mergeFixture();g.github.rest.git.getRef=async()=>({data:{object:{sha:'invalid'}}});await assert.rejects(M.merge(g.args),/Päähaaran versiota/);assert.equal(g.calls.merge,0);
});
test('all candidate callers require a nonempty verified revision before publication',()=>{
 for(const name of ['kilpailuhaku','calendar-import','calendar-scan'])assert.match(fs.readFileSync('.github/workflows/'+name+'.yml','utf8'),/if: needs.persist.outputs.revision != '' && needs.persist.outputs.pull_request == ''/);
 const workflow=fs.readFileSync('.github/workflows/mobile-tests.yml','utf8');assert.match(workflow,/id: checkout\n        continue-on-error: true/);assert.match(workflow,/if: steps.checkout.outcome == 'failure'/);assert.match(workflow,/pnpm test:mobile/);assert.match(fs.readFileSync('playwright.config.cjs','utf8'),/failOnFlakyTests:!!process.env.CI/);
});

test('final publication always tests the newest main that still contains the merged candidate',async()=>{
 const f=mergeFixture(),main='e'.repeat(40),comparisons=[];let dispatch;
 f.github.rest.git.getRef=async()=>({data:{object:{sha:main}}});f.github.rest.repos.compareCommitsWithBasehead=async args=>{comparisons.push(args.basehead);return{data:{status:'ahead'}}};f.github.rest.actions.createWorkflowDispatch=async args=>{dispatch=args};
 await M.merge(f.args);assert.deepEqual(comparisons,[main+'...'+f.args.revision,'b'.repeat(40)+'...'+main]);assert.equal(dispatch.ref,'main');assert.equal(dispatch.inputs.revision,main);
});
test('a replaced main cannot publish a merge it no longer contains',async()=>{
 const f=mergeFixture();f.github.rest.repos.compareCommitsWithBasehead=async args=>({data:{status:args.basehead.startsWith('b'.repeat(40))?'diverged':'ahead'}});
 await assert.rejects(M.merge(f.args),/ei kuulu nykyiseen/);assert.equal(f.calls.dispatch,0);
});
