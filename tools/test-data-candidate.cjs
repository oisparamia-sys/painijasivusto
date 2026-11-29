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
 const lock=JSON.parse(fs.readFileSync('tools/actions-lock.json'));for(const name of fs.readdirSync('.github/workflows').filter(n=>n.endsWith('.yml'))){const text=fs.readFileSync('.github/workflows/'+name,'utf8');for(const m of text.matchAll(/uses:\s+(actions\/[\w-]+)@([^\s]+)\s+# (v\d+)/g))assert.equal(m[2],lock.actions[m[1]+'@'+m[3]]);for(const m of text.matchAll(/uses:\s+([^\s]+)/g))if(!m[1].startsWith('./'))assert.match(m[1],/^actions\/[\w-]+@[a-f0-9]{40}$/);assert.match(text,/\npermissions:\n  contents: read\n/);}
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
  await D.publish({github,root,candidate:path.join(root,'candidate'),kind:'calendar',protectedMain:true,context:{runId:500,repo:{owner:'owner',repo:'repo'}},core:{setOutput:(k,v)=>outputs[k]=v}});
  assert.equal(git(['rev-parse','origin/main']),baseline);assert.equal(outputs.pull_request,'7');assert.equal(calls[0].head,'auto-calendar-500');assert.equal(calls[1].workflow_id,'mobile-tests.yml');assert.equal(calls[1].inputs.revision,outputs.revision);assert.equal(calls[1].inputs.auto_pr,'7');
 }finally{fs.rmSync(remote,{recursive:true,force:true});}
}));
