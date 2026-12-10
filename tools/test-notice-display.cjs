'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),N=require('../notices.js');
const notice=()=>({id:'one',revision:1,kind:'info',priority:'normal',targets:['home'],publishAt:'2026-12-10T12:01:00Z',expiresAt:null,translations:{fi:{title:'Otsikko',body:'Sisältö'},en:{title:'Title',body:'Body'}}});
test('notice display rounds only presentation to five minutes, including day and time zone boundaries',()=>{
 for(const [input,expected]of [['14:01','14:00'],['14:03','14:05'],['14:07','14:05'],['14:08','14:10'],['14:59','15:00']])assert.equal(N.roundedTime('2026-12-10T'+input+':00Z').toISOString(),'2026-12-10T'+expected+':00.000Z');
 assert.equal(N.roundedTime('2026-12-10T23:59:00Z').toISOString(),'2026-12-11T00:00:00.000Z');
 assert.match(N.publication('2026-12-10T21:59:00Z','fi','Europe/Helsinki'),/11\.12\.2026.*0[.:]00/);
 assert.match(N.publication('2026-07-10T20:59:00Z','en','Europe/Helsinki'),/11\/07\/2026.*00:00|11 Jul 2026.*00:00/);
 assert.equal(N.roundedTime('bad'),null);
});
test('dismissal tracks material content, scope, priority and publication but ignores technical revisions and expiry extensions',async()=>{
 const n=notice(),before=JSON.stringify(n),key=await N.fingerprint(n);assert.equal(key.length,64);assert.equal(JSON.stringify(n),before);
 assert.equal(await N.fingerprint({...n,revision:30,expiresAt:'2027-01-01'}),key);
 for(const patch of [{kind:'outage'},{priority:'urgent'},{targets:['all']},{publishAt:'2026-12-10T12:02:00Z'},{translations:{...n.translations,fi:{title:'Muutos',body:'Sisältö'}}},{translations:{...n.translations,en:{title:'Title',body:'Changed'}}}])assert.notEqual(await N.fingerprint({...n,...patch}),key);
 assert.equal(await N.fingerprint({...n,targets:['home','results']}),await N.fingerprint({...n,targets:['results','home']}));
});
test('real publication and expiry remain exact and independent of display rounding; urgency sorts the queue',()=>{
 const n=notice(),at=Date.parse(n.publishAt);assert.equal(N.active([n],at-1).length,0);assert.equal(N.active([n],at).length,1);
 assert.equal(N.active([{...n,expiresAt:'2026-12-10T12:02:01Z'}],Date.parse('2026-12-10T12:02:01Z')).length,0);
 assert.deepEqual(N.active([n,{...n,id:'urgent',priority:'urgent'},{...n,id:'important',priority:'important'}],at).map(n=>n.id),['urgent','important','one']);
 assert.equal(N.valid({version:2,checkedAt:n.publishAt,notices:[n]}),true);
 for(const patch of [{targets:['admin']},{expiresAt:'bad'},{expiresAt:'2026-01-01'},{translations:{fi:{title:'',body:'x'}}}])assert.equal(N.valid({version:2,checkedAt:n.publishAt,notices:[{...n,...patch}]}),false);
 assert.equal(N.valid({version:2,checkedAt:n.publishAt,notices:[n,n]}),false);
});
