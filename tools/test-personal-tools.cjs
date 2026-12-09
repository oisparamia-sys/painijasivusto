'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),P=require('../personal-tools.js'),U=require('./result-updates.cjs'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
test('calendar export preserves Finnish text, inclusive dates and folds UTF-8 lines without injecting fields',()=>{
 const text=P.ics({id:'calendar-1',title:'Äänekosken '+('painit '.repeat(30)),start:'2026-12-31',end:'2027-01-02',location:'Lahti, Suomi',description:'Rivi 1\nBEGIN:INJECTION',sourceUrl:'https://example.test/event'});
 assert.match(text,/DTSTART;VALUE=DATE:20261231\r\n/);assert.match(text,/DTEND;VALUE=DATE:20270103\r\n/);assert.ok(text.includes('\\nBEGIN:INJECTION'));assert.ok(!text.includes('\r\nBEGIN:INJECTION'));assert.ok(text.split('\r\n').every(line=>Buffer.byteLength(line)<=75));assert.ok(text.includes('Äänekosken'));
 assert.throws(()=>P.ics({id:'x',title:'x',start:'2026-02-30',end:'2026-03-01'}));
});
test('favorite transfer merges without replacing layout, losing choices or accepting malformed IDs',()=>{
 const current={version:1,sections:[{id:'favorites',visible:true}],athletes:[{id:'painija-000001',label:'Aino'}],clubs:[]},backup={app:'painija-favorites',version:1,athletes:[{id:'painija-000002',label:'Matti'}],clubs:[]};
 const merged=P.favorites(backup,current);assert.equal(merged.athletes.length,2);assert.deepEqual(merged.sections,current.sections);assert.equal(current.athletes.length,1);assert.throws(()=>P.favorites({...backup,athletes:[{id:'evil',label:'X'}]},current));assert.throws(()=>P.favorites({...backup,version:2},current));
});
test('result addition history does not invent old addition dates and records new or changed results exactly once',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'paini-additions-'));try{const data={competitions:[{source:'old',title:'Old',rows:[{place:1}]}]};const first=U.build(data,root,'2026-12-03T00:00:00Z');assert.equal(first.competitions[0].addedAt,null);data.competitions.push({source:'new',title:'New',rows:[]});const next=U.build(data,root,'2026-12-04T00:00:00Z');assert.equal(next.competitions[1].addedAt,'2026-12-04T00:00:00Z');data.competitions[0].rows[0].place=2;const changed=U.build(data,root,'2026-12-05T00:00:00Z');assert.equal(changed.competitions[0].changedAt,'2026-12-05T00:00:00Z');assert.deepEqual(U.build(data,root,'2026-12-06T00:00:00Z'),changed);}finally{fs.rmSync(root,{recursive:true});}
});
test('timed Helsinki exports preserve the verified start and never invent an end',()=>{
 const event={id:'timed',title:'Seurainfo',start:'2026-12-09',end:'2026-12-09',startTime:'19:30',timeZone:'Europe/Helsinki'};
 const winter=P.ics(event);assert.match(winter,/DTSTART:20261209T173000Z\r\n/);assert.doesNotMatch(winter,/DTEND[:;]/);
 assert.match(P.ics({...event,start:'2026-07-09',end:'2026-07-09'}),/DTSTART:20260709T163000Z/);
 assert.match(P.ics({...event,endTime:'21:00'}),/DTEND:20261209T190000Z/);
 assert.throws(()=>P.ics({...event,endTime:'18:00'}));assert.throws(()=>P.ics({...event,startTime:'99:30'}));assert.throws(()=>P.ics({...event,start:'2026-03-29',end:'2026-03-29',startTime:'03:30'}));assert.throws(()=>P.ics({...event,start:'2026-10-25',end:'2026-10-25',startTime:'03:30'}));
});
