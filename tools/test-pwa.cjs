'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),E=require('./export-pwa.cjs');
const digest=v=>crypto.createHash('sha256').update(v).digest('hex');
function worker({broken=false}={}){
 const base='https://example.test/painijasivusto/',files=[{file:'index.html',sha256:digest('shell')},{file:'offline.html',sha256:digest('offline')},{file:'script.js',sha256:digest('script')},{file:'i18n.js',sha256:digest('translation')}],workerSha256=digest('test-worker'),version=digest(JSON.stringify(files)+'\n'+workerSha256),prefix='paini-shell-'+encodeURIComponent('/painijasivusto/')+'-',previous='a'.repeat(64),cacheName=prefix+version,stores=new Map([[prefix+previous,new Map([[base+'script.js',new Response('old script')]])]]),events={},calls=[],messages=[];let offline=false,windows=[],activated=false;
 const caches={async open(name){if(!stores.has(name))stores.set(name,new Map());const m=stores.get(name);return{put:async(url,response)=>m.set(String(url),response.clone()),match:async url=>m.get(String(url))?.clone()};},async keys(){return [...stores.keys()]},async delete(name){return stores.delete(name)}};
 const fetch=async request=>{if(offline)throw Error('offline');const url=String(request.url||request);calls.push(url);const file=new URL(url).pathname.split('/').pop();if(file==='pwa-assets.json')return Response.json({files,workerSha256});return new Response(file==='index.html'?'shell':file==='offline.html'?'offline':file==='script.js'?(broken?'tampered':'script'):file==='i18n.js'?'translation':'private');};
 const self={location:{href:base+'sw.js'},addEventListener:(key,fn)=>events[key]=fn,clients:{claim:async()=>{},matchAll:async()=>windows},skipWaiting:async()=>{activated=true;}};
 const restart=()=>vm.runInNewContext(fs.readFileSync('tools/service-worker-template.js','utf8').replace('__PAINI_SHELL_VERSION__',version),{self,caches,crypto:crypto.webcrypto,URL,TextEncoder,Response,fetch,MessageChannel,setTimeout,clearTimeout});restart();
 const setWindows=(count,legacy=false)=>{windows=Array.from({length:count},(_,i)=>({id:'tab'+i,url:base,postMessage(m,ports){messages.push({id:this.id,...m});if(m.type==='PAINI_PREPARE_UPDATE'&&!legacy)ports[0].postMessage({prepared:m.version});},async navigate(url){messages.push({id:this.id,navigated:url});}}));};setWindows(1);
 const run=async(type,extra={})=>{let work;events[type]({...extra,waitUntil:p=>work=p,respondWith:p=>work=p});return await work;};
 return{run,stores,cacheName,calls,messages,setWindows,setNavigate:(index,fn)=>windows[index].navigate=fn,setAdmin:index=>windows[index].url=base+'yllapito.html',restart,version,base,prefix,previous,get source(){return windows[0]},setOffline:()=>offline=true,setBroken:value=>broken=value,get activated(){return activated;}};
}
test('manifest scope, icon dimensions and generated release match the public app',()=>{
 const m=JSON.parse(fs.readFileSync('manifest.webmanifest'));assert.equal(m.scope,'./');assert.equal(m.start_url,'./index.html');assert.equal(m.display,'standalone');assert.ok(m.icons.some(i=>i.purpose==='maskable'));
 for(const icon of m.icons){const p=fs.readFileSync(icon.src),[w,h]=icon.sizes.split('x').map(Number);assert.equal(p.readUInt32BE(16),w);assert.equal(p.readUInt32BE(20),h);}
 const shell=E.build('.',true);assert.ok(!shell.files.some(e=>/^(?:data\.js|ottelut-data\.js|yllapito|painijat|automaattihaku|tietovarasto|muutosjono)/.test(e.file)));assert.ok(shell.files.some(e=>e.file==='calendar.js'));
});
test('a partial or modified shell cannot replace the previous complete release',async()=>{const w=worker({broken:true});await assert.rejects(w.run('install'),/incomplete shell/);assert.equal(w.stores.has(w.cacheName),false);assert.ok(w.stores.has(w.prefix+w.previous));});
test('private data, feedback and administration never enter the shell cache',async()=>{
 const w=worker();await w.run('install');const before=[...w.stores.get(w.cacheName).keys()];
 for(const file of ['data.js','aineisto-manifest.json','kattavuus.json','calendar-manifest.json','calendar-data.json','tulokset/index.json','tietovarasto/lahteet/a.gz'])assert.equal(await w.run('fetch',{request:{url:w.base+file,method:'GET',mode:'cors'}}),undefined);
 assert.equal(await w.run('fetch',{request:{url:'https://feedback.supabase.co/rest/v1/feedback',method:'GET',mode:'cors'}}),undefined);
 await w.run('fetch',{request:{url:w.base+'yllapito.html',method:'GET',mode:'navigate'}});assert.deepEqual([...w.stores.get(w.cacheName).keys()],before);
});
for(const count of [1,2,5])test('an approved update safely activates with '+count+' open tabs',async()=>{
 const w=worker();await w.run('install');w.setWindows(count);await w.run('message',{data:{type:'PAINI_ACTIVATE_UPDATE'},source:w.source});assert.equal(w.activated,true);await w.run('activate');assert.equal(w.messages.filter(m=>m.type==='PAINI_APPLY_UPDATE').length,count);assert.equal(w.messages.some(m=>m.type==='PAINI_UPDATE_OTHER_TABS'),false);assert.ok(w.stores.has(w.prefix+w.previous));
});
test('a suspended old document stays pinned to its old script until its own navigation completes',async()=>{
 const w=worker();await w.run('install');w.setWindows(2);await w.run('message',{data:{type:'PAINI_ACTIVATE_UPDATE'},source:w.source});await w.run('activate');
 const request={url:w.base+'script.js?v=new',method:'GET',mode:'cors'};assert.equal(await(await w.run('fetch',{clientId:'tab1',request})).text(),'old script');
 await w.run('fetch',{resultingClientId:'new-tab1',request:{url:w.base,method:'GET',mode:'navigate'}});assert.equal(await(await w.run('fetch',{clientId:'new-tab1',request})).text(),'script');
 assert.equal((await w.run('fetch',{clientId:'tab1',request:{...request,url:w.base+'i18n.js'}})).status,503,'missing old assets cannot come from the new release');
});
test('a failed activation keeps the old release and can be retried after source recovery',async()=>{
 const w=worker();await w.run('install');w.stores.get(w.cacheName).set(w.base+'script.js',new Response('bad'));w.setBroken(true);await w.run('message',{data:{type:'PAINI_ACTIVATE_UPDATE'},source:w.source});assert.equal(w.activated,false);assert.equal(w.messages.at(-1).type,'PAINI_UPDATE_FAILED');assert.ok(w.stores.has(w.prefix+w.previous));w.setBroken(false);await w.run('message',{data:{type:'PAINI_ACTIVATE_UPDATE'},source:w.source});assert.equal(w.activated,true);
});
test('a restarted waiting worker activates completely offline using its verified saved manifest',async()=>{
 const w=worker();await w.run('install');w.restart();w.setOffline();await w.run('message',{data:{type:'PAINI_ACTIVATE_UPDATE'},source:w.source});assert.equal(w.activated,true);
});
test('numbered public scripts are served from the verified offline shell',async()=>{
 const w=worker();await w.run('install');const before=w.calls.length;const response=await w.run('fetch',{request:{url:w.base+'i18n.js?v=release',method:'GET',mode:'cors'}});assert.equal(await response.text(),'translation');assert.equal(w.calls.length,before);
});
test('an out-of-scope page cannot activate this service worker',async()=>{const w=worker();await w.run('install');await w.run('message',{data:{type:'PAINI_ACTIVATE_UPDATE'},source:{url:'https://example.test/other/'}});assert.equal(w.activated,false);});

test('an open administration page is pinned but never force-reloaded over unsaved work',async()=>{const w=worker();await w.run('install');w.setWindows(2);w.setAdmin(1);await w.run('message',{data:{type:'PAINI_ACTIVATE_UPDATE'},source:w.source});await w.run('activate');assert.equal(w.activated,true);assert.equal(w.messages.some(m=>m.id==='tab1'),false);assert.ok(w.stores.has(w.prefix+w.previous));});

test('an activation request is acknowledged with its verified worker version',async()=>{const w=worker();await w.run('install');const replies=[];await w.run('message',{data:{type:'PAINI_ACTIVATE_UPDATE'},source:w.source,ports:[{postMessage:value=>replies.push(value)}]});assert.equal(replies.length,1);assert.equal(replies[0].type,'PAINI_ACTIVATION_ACK');assert.match(replies[0].version,/^[a-f0-9]{64}$/);assert.equal(w.activated,true);});

test('legacy navigation finishes after activation and is owned by a live message event',async()=>{
 const w=worker();await w.run('install');w.setWindows(2,true);let active=false,attempts=0,finish;
 w.setNavigate(1,async()=>{if(!active)throw Error('navigation is not available during activation');attempts++;await new Promise(resolve=>finish=resolve);});
 await w.run('message',{data:{type:'PAINI_ACTIVATE_UPDATE'},source:w.source});await w.run('activate');active=true;
 let completed=false;const hello=()=>w.run('message',{data:{type:'PAINI_CLIENT_HELLO'},source:w.source});
 const first=hello().then(()=>completed=true);for(let n=0;n<100&&!attempts;n++)await new Promise(resolve=>setTimeout(resolve,1));
 assert.equal(attempts,1,'an old background page is migrated when the first new document is ready');assert.equal(completed,false,'the event must keep navigation alive until it settles');
 const second=hello();await new Promise(resolve=>setTimeout(resolve,10));assert.equal(attempts,1,'concurrent hellos must not reload the same old page repeatedly');finish();await Promise.all([first,second]);
 await w.run('fetch',{resultingClientId:'tab1',request:{url:w.base,method:'GET',mode:'navigate'}});await hello();assert.equal(attempts,1,'an upgraded document is not migrated again');
});
const launch=w=>w.run('fetch',{resultingClientId:'cold',request:{url:w.base+'index.html',method:'GET',mode:'navigate'}});
test('cold launch repairs stale HTML and missing boot scripts before returning a document',async()=>{
 const w=worker();await w.run('install');const cache=w.stores.get(w.cacheName);
 cache.set(w.base+'index.html',new Response('stale'));cache.delete(w.base+'script.js');
 w.restart();assert.equal(await (await launch(w)).text(),'shell');
 assert.equal(await cache.get(w.base+'script.js').clone().text(),'script');
 w.restart();w.setOffline();assert.equal(await (await launch(w)).text(),'shell');
});
test('a damaged manifest marker alone does not break offline startup',async()=>{
 const w=worker();await w.run('install');w.stores.get(w.cacheName).set(w.base+'paini-shell-manifest',new Response('{}'));
 w.restart();w.setOffline();assert.equal(await (await launch(w)).text(),'shell');
});
test('a mismatched script never boots, but the next valid repair succeeds',async()=>{
 const w=worker();await w.run('install');w.stores.get(w.cacheName).delete(w.base+'script.js');w.setBroken(true);
 const response=await launch(w);assert.equal(response.status,503);assert.match(await response.text(),/Yritä uudelleen/);
 w.setBroken(false);assert.equal(await (await launch(w)).text(),'shell');
});
test('a live worker rebuilds the manifest after full storage eviction before an offline restart',async()=>{
 const w=worker();await w.run('install');w.stores.clear();
 assert.equal(await (await launch(w)).text(),'shell');
 w.restart();w.setOffline();assert.equal(await (await launch(w)).text(),'shell');
});
