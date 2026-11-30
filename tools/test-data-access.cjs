'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{create,parseResults,validateManifest}=require('../data-access.js');
const hash=async text=>crypto.createHash('sha256').update(text).digest('hex');
async function fixture(){
 const data={version:1,updatedAt:'v1',competitions:[]},files={'data.js':'"use strict";\nwindow.PAINI_SHARED_DATA = '+JSON.stringify(data)+';\n','kattavuus.json':JSON.stringify({resultsVersion:'v1',total:{competitions:0}}),'ottelut-public.json':'{"version":3}'};
 const descriptors={};for(const [key,file]of Object.entries({results:'data.js',coverage:'kattavuus.json',bouts:'ottelut-public.json'}))descriptors[key]={file,sha256:await hash(files[file])};
 const manifest={version:1,revision:'a'.repeat(64),files:descriptors},store=new Map(),requests=[];let offline=false,broken=false;
 const io=create({base:'https://example.test/paini/',hash,cache:{get:async key=>store.get(key),put:async(key,text)=>store.set(key,text)},fetch:async url=>{requests.push(String(url));if(offline)throw Error('offline');const name=new URL(url).pathname.split('/').pop();return {ok:true,text:async()=>broken?'corrupt':files[name],json:async()=>manifest};}});
 return {io,manifest,data,store,requests,setOffline:()=>offline=true,setBroken:()=>broken=true};
}
test('verified data is reused offline and an unchanged revision never downloads the large result file twice',async()=>{
 const f=await fixture();await f.io.bundle(await f.io.manifest());await f.io.remember(f.manifest);f.io.clearMemory();f.setOffline();
 assert.deepEqual((await f.io.bundle(await f.io.previous())).data,f.data);assert.equal(f.requests.filter(url=>url.includes('data.js')).length,1);
});
test('mismatched publication, unsafe file paths and corrupt cached data cannot replace accepted data',async()=>{
 const f=await fixture();f.setBroken();await assert.rejects(()=>f.io.bundle(f.manifest),/täsmää/);assert.equal(f.store.size,0);
 const bad=structuredClone(f.manifest);bad.files.results.file='https://evil.test/data.js';assert.throws(()=>validateManifest(bad));
});
test('data source is parsed as JSON without executing JavaScript',()=>{
 assert.equal(parseResults('window.PAINI_SHARED_DATA={"version":1};').version,1);
 assert.throws(()=>parseResults('window.PAINI_SHARED_DATA={}; alert("bad");'));
});
test('failed private storage never prevents loading verified data',async()=>{
 const f=await fixture();const io=create({base:'https://example.test/',hash,cache:{get:()=>{throw Error();},put:()=>{throw Error();}},fetch:async url=>({ok:true,text:async()=>new URL(url).pathname==='/data.js'?'"use strict";\nwindow.PAINI_SHARED_DATA = '+JSON.stringify(f.data)+';\n':JSON.stringify({resultsVersion:'v1',total:{competitions:0}})})});
 assert.deepEqual((await io.bundle(f.manifest)).data,f.data);
});

test('coverage history is hash-verified, cached offline and rejects unsafe history references',async()=>{
 const f=await fixture(),history={version:1,samples:[]},text=JSON.stringify(history),cache=new Map();let offline=false;
 const manifest=structuredClone(f.manifest);manifest.files.coverageHistory={file:'kattavuushistoria.json',sha256:await hash(text)};
 const contents={'data.js':'window.PAINI_SHARED_DATA='+JSON.stringify(f.data),'kattavuus.json':JSON.stringify({resultsVersion:'v1',total:{competitions:0}}),'kattavuushistoria.json':text};
 manifest.files.results.sha256=await hash(contents['data.js']);
 const io=create({base:'https://test/',hash,cache:{get:async k=>cache.get(k),put:async(k,v)=>cache.set(k,v)},fetch:async url=>{if(offline)throw Error('offline');return {ok:true,text:async()=>contents[new URL(url).pathname.slice(1)]};}});
 assert.deepEqual((await io.bundle(manifest)).coverage.history,history);io.clearMemory();offline=true;assert.deepEqual((await io.bundle(manifest)).coverage.history,history);
 const bad=structuredClone(manifest);bad.files.coverageHistory.file='../history.json';assert.throws(()=>validateManifest(bad));
});

test('quota exhaustion cannot replace the previous complete offline snapshot',async()=>{
 const first=await fixture();await first.io.bundle(first.manifest);assert.equal(await first.io.remember(first.manifest),true);
 const next=structuredClone(first.manifest);next.revision='b'.repeat(64);const content='window.PAINI_SHARED_DATA='+JSON.stringify({...first.data,updatedAt:'v2'}),coverage=JSON.stringify({resultsVersion:'v2',total:{competitions:0}});next.files.results.sha256=await hash(content);next.files.coverage.sha256=await hash(coverage);let pruned=false;
 const io=create({base:'https://example.test/paini/',hash,cache:{get:async k=>first.store.get(k),put:async(k,v)=>{if(k.includes('kattavuus.json'))throw Error('QuotaExceededError');first.store.set(k,v);},prune:async()=>{pruned=true;}},fetch:async url=>({ok:true,text:async()=>new URL(url).pathname.endsWith('data.js')?content:coverage})});
 assert.equal((await io.bundle(next)).data.updatedAt,'v2');assert.equal(await io.remember(next),false);assert.equal((await io.previous()).revision,first.manifest.revision);assert.equal(pruned,false);
 first.io.clearMemory();first.setOffline();assert.deepEqual((await first.io.bundle(await first.io.previous())).data,first.data);
});

test('one online visit saves bouts for their first opening offline',async()=>{
 const f=await fixture();await f.io.bundle(f.manifest);assert.equal(f.requests.some(url=>url.includes('ottelut-public.json')),false);
 assert.equal(await f.io.remember(f.manifest),true);f.io.clearMemory();f.setOffline();
 assert.equal(JSON.parse(await f.io.file(await f.io.previous(),'bouts')).version,3);
 assert.equal(f.requests.filter(url=>url.includes('ottelut-public.json')).length,1);
});
test('background caching and opening bouts share a download and failed downloads can retry',async()=>{
 const f=await fixture(),body='{"version":3}';let release,calls=0,broken=true;
 const gate=new Promise(resolve=>release=resolve),io=create({base:'https://test/',hash,fetch:async()=>{calls++;await gate;if(broken)throw Error('offline');return{ok:true,text:async()=>body};}});
 const a=io.file(f.manifest,'bouts'),b=io.file(f.manifest,'bouts');release();await assert.rejects(a,/offline/);await assert.rejects(b,/offline/);assert.equal(calls,1);
 broken=false;assert.equal(await io.file(f.manifest,'bouts'),body);assert.equal(calls,2);
});
test('failed bout warming preserves the last complete offline version',async()=>{
 const f=await fixture();await f.io.bundle(f.manifest);await f.io.remember(f.manifest);
 const next=structuredClone(f.manifest);next.revision='b'.repeat(64);next.files.bouts.sha256='c'.repeat(64);f.io.clearMemory();f.setOffline();
 assert.equal(await f.io.remember(next),false);assert.equal((await f.io.previous()).revision,f.manifest.revision);
 assert.equal(JSON.parse(await f.io.file(f.manifest,'bouts')).version,3);
});

test('online retry can finish storage after a temporary cache write failure',async()=>{
 const f=await fixture(),stored=new Map();let blocked=true;
 const io=create({base:'https://test/',hash,cache:{get:async k=>stored.get(k),put:async(k,v)=>{if(blocked)throw Error('storage busy');stored.set(k,v);}},fetch:async()=>({ok:true,text:async()=>'{"version":3}'})});
 const manifest=structuredClone(f.manifest);manifest.files.results={file:'data.js',sha256:await hash('{"version":3}')};manifest.files.coverage={file:'kattavuus.json',sha256:await hash('{"version":3}')};
 for(const key of ['results','coverage','bouts'])await io.file(manifest,key);
 assert.equal(await io.remember(manifest),false);blocked=false;assert.equal(await io.remember(manifest),true);
});
