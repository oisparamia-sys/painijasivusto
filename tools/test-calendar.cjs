'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),C=require('../calendar-core.js'),E=require('./export-calendar.cjs');
const event=(id,start,end=start)=>({id,title:'Testileiri',start,end,location:'Kuortane',category:'camp',tags:['U17'],description:'Virallinen kutsu',sourceUrl:'https://www.painiliitto.fi/events/'+id+'/',links:[{label:'Leirikutsu',href:'https://www.painiliitto.fi/kutsu.pdf'}],status:'scheduled'});
const data=events=>({version:1,updatedAt:'2026-11-28T00:00:00Z',coverage:{complete:true,start:'2026-01-01',end:'2027-12-31'},events});
test('inclusive multi-month and year-boundary events appear once in each correct month',()=>{
 const d=C.validate(data([event('one','2026-11-30','2026-12-04'),event('two','2026-12-30','2027-01-02'),event('three','2026-12-31')]));
 assert.deepEqual(C.events(d,'2026-11').map(e=>e.id),['one']);assert.deepEqual(C.events(d,'2026-12').map(e=>e.id),['one','two','three']);assert.deepEqual(C.events(d,'2027-01').map(e=>e.id),['two']);
 assert.deepEqual(C.bounds('2028-02'),['2028-02-01','2028-02-29']);assert.equal(C.shift('2026-12',1),'2027-01');assert.equal(C.shift('2026-01',-1),'2025-12');
});
test('fuzzy calendar filtering keeps exact day/month order and event types',()=>{
 const U=require('../site-utils.js'),d=data([{...event('one','2026-03-08'),title:'Helsingin painit',category:'competition'}, {...event('two','2026-08-03','2026-08-05'),title:'Helsingin leiri'}]);
 assert.equal(C.events(d,'2026-03',{query:'helsngin',matches:U.matchesCompetitionQuery}).length,1);
 assert.equal(C.events(d,'2026-03',{query:'3.8',matches:U.matchesCompetitionQuery}).length,0);
 assert.equal(C.events(d,'2026-08',{query:'4.8',matches:U.matchesCompetitionQuery}).length,1);
 assert.equal(C.events(d,'2026-08',{category:'competition'}).length,0);
});
test('the UI never treats an uncollected month as an officially empty month',()=>{
 const d=data([]);assert.equal(C.covered(d,'2026-11'),true);assert.equal(C.covered(d,'2028-01'),false);d.coverage.complete=false;assert.equal(C.covered(d,'2026-11'),false);
});
test('invalid dates, duplicate identities and executable URLs reject the entire update',()=>{
 for(const change of [e=>e.start='2026-02-30',e=>e.end='2025-01-01',e=>e.links[0].href='javascript:alert(1)',e=>e.sourceUrl='https://attacker.test/events/a',e=>e.links[0].href='data:text/html,unsafe',e=>e.category='../../bad']){const e=event('one','2026-01-01');change(e);assert.throws(()=>C.validate(data([e])));}
 assert.throws(()=>C.validate(data([event('one','2026-01-01'),event('one','2026-02-01')])));
});
test('removed, cancelled and postponed source entries remain inspectable',()=>{
 const d=data(['removed','cancelled','postponed'].map((status,n)=>({...event(String(n),'2026-11-01'),status})));assert.equal(C.events(C.validate(d),'2026-11').length,3);
});
test('the calendar manifest verifies the exact accepted data and is not replaced by invalid data',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'paini-calendar-export-'));try{const raw=JSON.stringify(data([event('one','2026-11-01')]))+'\n';fs.writeFileSync(path.join(root,'calendar-data.json'),raw);const manifest=E.build(root);assert.equal(manifest.sha256,crypto.createHash('sha256').update(raw).digest('hex'));assert.equal(manifest.events,1);const before=fs.readFileSync(path.join(root,'calendar-manifest.json'));fs.writeFileSync(path.join(root,'calendar-data.json'),'{}');assert.throws(()=>E.build(root));assert.deepEqual(fs.readFileSync(path.join(root,'calendar-manifest.json')),before);}finally{fs.rmSync(root,{recursive:true,force:true});}
});

test('translated category searches and aggregate camp/competition filters preserve every source category',()=>{
 const d=data(['camp','boys-camp','girls-camp','women-camp','youth-camp','sm','competition'].map((category,n)=>({...event(String(n),'2026-11-30'),category})));
 const U=require('../site-utils.js');assert.equal(C.events(d,'2026-11',{query:'Camps',matches:U.matchesCompetitionQuery}).length,5);assert.equal(C.events(d,'2026-11',{query:'Läger',matches:U.matchesCompetitionQuery}).length,5);assert.equal(C.events(d,'2026-11',{category:'all-camps'}).length,5);assert.equal(C.events(d,'2026-11',{category:'camp'}).length,1);assert.equal(C.events(d,'2026-11',{category:'all-competitions'}).length,2);for(const category of ['__proto__','constructor'])assert.equal(C.events(d,'2026-11',{category}).length,0);
});
test('upcoming events include ongoing events and exclude cancelled or ended ones',()=>{
 const d=data([event('past','2026-11-01'),event('ongoing','2026-11-28','2026-11-30'),event('next','2026-12-01'),{...event('cancelled','2026-11-29'),status:'cancelled'}]);assert.deepEqual(C.upcoming(d,'2026-11-29').map(e=>e.id),['ongoing','next']);
});

test('verified calendar import retains absent events, refuses stale bases and preserves source identities',()=>{
 const I=require('./import-calendar.cjs'),raw=JSON.stringify(data([event('old','2026-01-01')])),baseSha256=crypto.createHash('sha256').update(raw).digest('hex'),input={version:1,baseSha256,checkedAt:new Date().toISOString(),events:[event('new','2026-12-01')]};
 const files=I.prepare(raw,input),next=JSON.parse(files.get('calendar-data.json'));assert.equal(next.events.length,2);assert.deepEqual(next.coverage,data([]).coverage);assert.equal(JSON.parse(files.get('calendar-manifest.json')).sha256,crypto.createHash('sha256').update(files.get('calendar-data.json')).digest('hex'));
 assert.throws(()=>I.prepare(raw,{...input,baseSha256:'0'.repeat(64)}));assert.throws(()=>I.prepare(raw,{...input,events:[]}));assert.throws(()=>I.prepare(raw,{...input,checkedAt:'2000-01-01T00:00:00Z'}));assert.throws(()=>I.prepare(raw,{...input,events:[{...event('new','2026-12-01'),sourceUrl:event('old','2026-01-01').sourceUrl}]}));assert.throws(()=>I.prepare(raw,{...input,events:[{...event('old','2026-01-01'),sourceUrl:'https://www.painiliitto.fi/other/'}]}));
});
test('calendar import writes and rolls back its data, report and manifest as one unit',()=>{
 const I=require('./import-calendar.cjs'),root=fs.mkdtempSync(path.join(os.tmpdir(),'paini-import-test-'));
 try{
  const raw=JSON.stringify(data([event('old','2026-01-01')]));for(const file of ['calendar-data.json','calendar-report.json','calendar-manifest.json'])fs.writeFileSync(path.join(root,file),file==='calendar-data.json'?raw:'before');
  const input={version:1,baseSha256:crypto.createHash('sha256').update(raw).digest('hex'),checkedAt:new Date().toISOString(),events:[event('new','2026-12-01')]},file=path.join(root,'import.json');fs.writeFileSync(file,JSON.stringify(input));
  const rename=fs.renameSync;let failed=false;fs.renameSync=(a,b)=>{if(b===path.join(root,'calendar-report.json')&&!failed){failed=true;throw Error('disk failure');}return rename(a,b);};
  try{assert.throws(()=>I.apply(root,file),/disk failure/);}finally{fs.renameSync=rename;}
  assert.equal(fs.readFileSync(path.join(root,'calendar-data.json'),'utf8'),raw);assert.equal(fs.readFileSync(path.join(root,'calendar-manifest.json'),'utf8'),'before');assert.equal(I.apply(root,file).events,2);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

function verifiedInput(events,raw){const checkedAt=new Date().toISOString();return {version:2,baseSha256:crypto.createHash('sha256').update(raw).digest('hex'),checkedAt,sources:[{url:'https://www.painiliitto.fi/',requestedMonth:'2026-12',observedMonth:'2026-12',complete:false}],events,checks:events.map(e=>({eventId:e.id,sourceUrl:'https://www.painiliitto.fi/',checkedAt,confirmed:true,verifiedFields:['title','start','end','location','category','description','tags','links','status'],statusEvidence:''}))};}
test('verified partial calendar import retains absent records, requires matching visible month, and rejects duplicate sources',()=>{
 const I=require('./import-calendar.cjs'),raw=JSON.stringify(data([event('painiliitto-1-0r','2026-11-01')])),e=event('painiliitto-2-0r','2026-12-05'),input=verifiedInput([e],raw);
 const accepted=JSON.parse(I.prepare(raw,input).get('calendar-data.json'));assert.equal(accepted.events.length,2);assert.equal(accepted.coverage.complete,false);assert.equal(accepted.coverage.lastCompleteAt,data([]).updatedAt);
 for(const change of [i=>i.sources[0].observedMonth='2026-10',i=>i.checks=[],i=>i.checks[0].confirmed=false,i=>i.checks[0].verifiedFields=['title'],i=>i.sources[0].url='https://attacker.test/',i=>i.events[0].status='removed']){const broken=structuredClone(input);change(broken);assert.throws(()=>I.prepare(raw,broken));}
 const duplicate=verifiedInput([{...e,id:'painiliitto-3-0r',sourceUrl:'https://painiliitto.fi/events/painiliitto-1-0r/#same'}],raw);assert.throws(()=>I.prepare(raw,duplicate),/toisen tunnisteen/);
});
test('cancellation and reinstatement must be explicitly confirmed, never inferred from an incomplete search',()=>{
 const I=require('./import-calendar.cjs'),e=event('painiliitto-2-0r','2026-12-05'),raw=JSON.stringify(data([e])),input=verifiedInput([{...e,status:'cancelled'}],raw);assert.throws(()=>I.prepare(raw,input),/vahvistuksen/);input.checks[0].statusEvidence='Kilpailu on peruttu.';const next=I.prepare(raw,input).get('calendar-data.json');assert.equal(JSON.parse(next).events[0].status,'cancelled');const restore=verifiedInput([e],next);assert.throws(()=>I.prepare(next,restore),/palautus/);restore.checks[0].statusEvidence='Kilpailu järjestetään alkuperäisen suunnitelman mukaan.';assert.equal(JSON.parse(I.prepare(next,restore).get('calendar-data.json')).events[0].status,'scheduled');
});
test('automatic JSON receiver executes protected-main code and accepts only its exact data products',()=>{
 const workflow=fs.readFileSync('.github/workflows/calendar-import.yml','utf8'),D=require('./data-candidate.cjs');assert.match(workflow,/branches: \['kalenterituonti\/\*\*'\]/);assert.match(workflow,/paths: \['calendar-import.json'\]/);assert.match(workflow,/ref: main/);assert.match(workflow,/JSON.parse\(bytes\).version!==2/);assert.match(workflow,/persist-data.yml@[a-f0-9]{40}/);assert.match(workflow,/python3 tools\/shared-database.py build/);
 for(const file of ['calendar-data.json','calendar-report.json','calendar-manifest.json','tietokanta.sqlite.gz','tietokanta-tila.json','database-public-index.json'])assert.equal(D.allowed(file,'calendar'),true,file);
 for(const file of ['data.js','script.js','calendar-import.json','ottelut-data.js','.github/workflows/mobile-tests.yml','tulokset/index.json','aineisto-manifest.json'])assert.equal(D.allowed(file,'calendar'),false,file);
});

test('verified ChatGPT calendar cutover keeps legacy scans manual and the shared competition schedule active',()=>{
 const old=fs.readFileSync('.github/workflows/calendar-scan.yml','utf8'),current=fs.readFileSync('.github/workflows/calendar-import.yml','utf8'),shared=fs.readFileSync('.github/workflows/kilpailuhaku.yml','utf8');
 assert.match(old,/if: github.event_name != 'schedule' \|\| vars.PAINI_CHATGPT_CALENDAR_READY != 'true'/);assert.match(old,/workflow_dispatch:/);assert.doesNotMatch(old,/^  schedule:/m);
 assert.match(current,/calendar-import.json/);assert.ok(!current.includes('PAINI_CHATGPT_CALENDAR_READY'));assert.match(shared,/^  schedule:/m);assert.match(shared,/name: Kilpailujen automaattihaku/);
});
test('calendar timing is derived only from a verified exact event date, without guessing other clocks',()=>{
 const event={id:'e',category:'meeting',location:'Teams',start:'2026-12-09',end:'2026-12-09',description:'Seurainfo 9.12.2026 klo 19:30. Ilmoittaudu klo 14.',sourceUrl:'https://www.painiliitto.fi/events/seurainfo/',verifiedAt:'2026-12-03T06:00:00Z'};
 const timed=C.withTiming(event);assert.equal(timed.startTime,'19:30');assert.equal(timed.timeZone,'Europe/Helsinki');assert.equal(timed.timeEvidence.sourceUrl,event.sourceUrl);assert.equal(C.withTiming(timed),timed);assert.equal(C.withTiming({...event,category:'international',location:'Tokyo'}).startTime,undefined);assert.equal(C.withTiming({...event,verifiedAt:null}).startTime,undefined);assert.equal(C.withTiming({...event,description:'Ilmoittaudu 8.12.2026 klo 14:00'}).startTime,undefined);assert.equal(C.withTiming({...event,description:event.description+' Toinen tilaisuus 9.12.2026 klo 20:30'}).startTime,undefined);
});

 test('a regional championship Cup remains in both filters without modifying source data',()=>{
  const real=JSON.parse(fs.readFileSync(path.join(__dirname,'../calendar-data.json'),'utf8'));
  const actual=real.events.find(e=>e.id==='painiliitto-19570-0r');assert.ok(actual);assert.equal(actual.category,'cup');
  const before=JSON.stringify(real),U=require('../site-utils.js');
  for(const category of ['cup','regional','all-competitions'])assert.equal(C.events(real,'2027-01',{category}).filter(e=>e.id===actual.id).length,1);
  assert.equal(C.events(real,'2027-02',{category:'regional'}).filter(e=>e.id===actual.id).length,0);
  for(const query of ['Regional championships','Region- och distriktsmästerskap'])assert.ok(C.events(real,'2027-01',{category:'regional',query,matches:U.matchesCompetitionQuery}).some(e=>e.id===actual.id));
  assert.equal(JSON.stringify(real),before);
  for(const category of ['camp','youth-camp','course','meeting','other'])assert.equal(C.belongs({...actual,category},'regional'),false,category);
  assert.equal(C.belongs({...actual,title:'Nuorten Suomi Cup'},'regional'),false);
  assert.equal(C.belongs({...actual,title:'Etelä-Pohjanmaan piirinmestaruuspainit'},'regional'),true);
 });
