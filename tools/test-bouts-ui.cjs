'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const B=require('../ottelut.js');
const people=['Aleksi Mäki','Aleksis Makinen','Anni Niemi','Anneli Nimi','Urho Susi','Mikael Pyysalo','John Smith','Li An','李 明'].map((name,i)=>({id:'p'+i,nameWords:B.words(name)}));
people[0].nameWords.push(...B.words('Aleksi vanha nimi'));
const ids=values=>[...values].sort();
test('indexed fuzzy and strict search match the previous rules, including aliases and empty queries',()=>{
 const index=B.createSearch(people);
 for(const query of ['', 'a','al','ale','alek','aleks','aleksi','aleksi mä','aleksi maki','alekis','ale','urho suis','urho su','mikael','mikale','john smtih','li','an','xx','李'])for(const strict of [false,true]){
  const words=B.words(query),expected=people.filter(p=>(strict?B.matchesStrictly:B.matchesName)(p,words)).map(p=>p.id);
  assert.deepEqual(ids(index.find(words,strict)),ids(expected),query+' strict='+strict);
 }
 // Cache eviction must not alter earlier results.
 for(let i=0;i<80;i++)index.find(B.words('search'+i));
 assert.deepEqual(ids(index.find(B.words('aleksi'))),ids(people.filter(p=>B.matchesName(p,['aleksi'])).map(p=>p.id)));
});
test('rolling edit distance preserves insertions, deletions, substitutions and adjacent swaps',()=>{
 assert.equal(B.distance('mikael','mikale'),1);assert.equal(B.distance('aleksi','alekis'),1);
 assert.equal(B.distance('','abc'),3);assert.equal(B.distance('abc',''),3);assert.equal(B.distance('abcd','badc'),2);
 assert.equal(B.distance('abcd','abcd'),0);assert.equal(B.distance('abc','xyz'),3);
});
function packed(){return{version:3,checkedAt:'2026-11-23',competitions:[{key:'https://turniereklassisch.ringerdb.de/VT/2026/FI/test/indexFIN.htm',year:2026,details:'Testi, 1.1.2026'}],participants:[['r1','p1',0,'Pojat','30'],['r2','p2',0,'Pojat','30']],matches:[['m1',0,'Pojat','30','1',0,1,0,'PV',[4,2],'FIN30.htm'],['m2',0,'Pojat','30','2',0,1,1,'PV',[1,2],'FIN30.htm']],excluded:[[0,[0,1]]]};}
test('cached source decoding preserves every bout, result reference and source URL',()=>{
 const input=packed(),decoded=B.unpack(input);
 assert.equal(decoded.matches.length,2);assert.equal(decoded.matches[0].red,'r1');assert.equal(decoded.matches[1].winner,'r2');
 assert.equal(decoded.matches[0].source,'https://turniereklassisch.ringerdb.de/VT/2026/FI/test/FIN30.htm');
 assert.equal(decoded.matches[0].source,decoded.matches[1].source);assert.equal(input.matches[0][5],0);
 for(const bad of [0.5,-1,3]){const invalid=packed();invalid.matches[0][1]=bad;assert.throws(()=>B.unpack(invalid),/Kilpailuviittaus/);}
});
test('preparation follows current result IDs after a split while retaining old athlete history',()=>{
 const bouts=B.unpack(packed()),data={competitions:[{source:bouts.competitions[0].key,rows:[{resultId:'r1',athleteId:'new-p1',name:'Urho Susi',club:'Seura',category:'Pojat',weight:'30'},{resultId:'r2',athleteId:'p2',name:'Leo Testi',club:'Seura',category:'Pojat',weight:'30'}]}],athleteRegistry:{athletes:[{id:'p1',name:'Urho Susi'},{id:'new-p1',name:'Urho Susi'},{id:'p2',name:'Leo Testi'}]}};
 const result=B.prepare(data,{},bouts);
 assert.equal(result.matches[0].red.id,'new-p1');assert.equal(result.matches[1].winner.id,'p2');assert.equal(result.matches.length,2);
 const invalid=B.unpack(packed());invalid.matches[1].source='https://example.test/wrong.htm';assert.throws(()=>B.prepare(data,{},invalid),/Lähdeosoite/);
});

test('bout outcomes and yearly totals follow the selected wrestler and keep ambiguous identities neutral',()=>{
 const a={id:'a'},b={id:'b'},make=(year,winner,extra={})=>({competition:{year},red:a,blue:b,winner,...extra});
 const matches=[make(2024,a),make(2024,b),make(2025,a),make(2025,a,{identityConflict:true}),make(undefined,b)];
 assert.equal(B.boutOutcome(matches[0],'a'),'win');assert.equal(B.boutOutcome(matches[0],'b'),'loss');
 assert.equal(B.boutOutcome(matches[3],'a'),'neutral');assert.equal(B.boutOutcome(matches[0],'other'),'neutral');
 assert.deepEqual(B.yearlyBouts(matches,'a'),[{year:'2024',win:1,loss:1,neutral:0,total:2},{year:'2025',win:1,loss:0,neutral:1,total:2},{year:'Ei päivämäärää',win:0,loss:1,neutral:0,total:1}]);
 assert.equal(B.yearlyBouts(matches,'b').reduce((n,row)=>n+row.total,0),matches.length);
});

test('omitted bouts and visible bouts apply the same competition and year scope',()=>{const {inCompetitionScope:inside}=require('../ottelut.js');assert.equal(inside({key:'A',year:2025},'', '2026'),false);assert.equal(inside({key:'A',year:2026},'', '2026'),true);assert.equal(inside({key:'A',year:2026},'B', '2026'),false);assert.equal(inside({key:'A',year:2026},'', ''),true);assert.equal(inside(undefined,'',''),false);});

test('bout search indexes joined and hyphenated names in both directions',()=>{for(const [name,query] of [['Oliver Iso-Korpi','oliver isokorpi'],['Annamaria Mäkilinna','anna-maria maki-linna']]){const index=B.createSearch([{id:'p1',nameWords:B.words(name)}]);assert.ok(index.find(B.words(query)).has('p1'));}});

test('hyphen indexing retains each first-name segment',()=>{assert.ok(B.createSearch([{id:'p1',nameWords:B.words('Anna-Maria Laine',true)}]).find(B.words('maria')).has('p1'));});
