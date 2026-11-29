'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),C=require('../calendar-core.js'),E=require('./export-calendar.cjs');
const event=(id,start,end=start)=>({id,title:'Testileiri',start,end,location:'Kuortane',category:'camp',tags:['U17'],description:'Virallinen kutsu',sourceUrl:'https://www.painiliitto.fi/events/test/',links:[{label:'Leirikutsu',href:'https://www.painiliitto.fi/kutsu.pdf'}],status:'scheduled'});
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
