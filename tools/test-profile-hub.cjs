'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),A=require('../profile-hub.js');
test('local competition interests validate routes, bound storage and retain no remote identities',()=>{
 const event={title:'Helsinki Open',hash:'#nakyma=kisat&kisa=abc'};
 assert.deepEqual(A.normalize([event,event,{title:'Bad',hash:'javascript:alert(1)'},{title:'No event',hash:'#nakyma=kisat'},{title:'No person',hash:'#painija=painija-000001'}]),[event]);
 assert.equal(A.normalize(Array.from({length:110},(_,i)=>({...event,hash:event.hash+i}))).length,100);assert.equal(A.route('#nakyma=calendar&kalenteritapahtuma=event'),true);assert.deepEqual(A.normalize(null),[]);
});
