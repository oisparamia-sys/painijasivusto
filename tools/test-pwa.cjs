'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),E=require('./export-pwa.cjs');
const digest=v=>crypto.createHash('sha256').update(v).digest('hex');
function worker({broken=false}={}){
 const base='https://example.test/painijasivusto/',files=[{file:'index.html',sha256:digest('shell')},{file:'offline.html',sha256:digest('offline')},{file:'script.js',sha256:digest('script')},{file:'i18n.js',sha256:digest('translation')}],workerSha256=digest('test-worker'),version=digest(JSON.stringify(files)+'\n'+workerSha256),prefix='paini-shell-'+encodeURIComponent('/painijasivusto/')+'-',cacheName=prefix+version,stores=new Map([[prefix+'previous',new Map()]]),events={},calls=[],messages=[];
 let windows=[{url:base}],activated=false;
 const caches={async open(name){if(!stores.has(name))stores.set(name,new Map());const m=stores.get(name);return{put:async(url,response)=>m.set(String(url),response.clone()),match:async url=>m.get(String(url))?.clone()};},async keys(){return [...stores.keys()]},async delete(name){return stores.delete(name)}};
 const fetch=async request=>{const url=String(request.url||request);calls.push(url);const file=new URL(url).pathname.split('/').pop();if(file==='pwa-assets.json')return Response.json({files,workerSha256});return new Response(file==='index.html'?'shell':file==='offline.html'?'offline':file==='script.js'?(broken?'tampered':'script'):file==='i18n.js'?'translation':'private');};
 const self={location:{href:base+'sw.js'},addEventListener:(key,fn)=>events[key]=fn,clients:{claim:async()=>{},matchAll:async()=>windows},skipWaiting:async()=>{activated=true;}};
 vm.runInNewContext(fs.readFileSync('tools/service-worker-template.js','utf8').replace('__PAINI_SHELL_VERSION__',version),{self,caches,crypto:crypto.webcrypto,URL,TextEncoder,Response,fetch});
 const run=async(type,extra={})=>{let work;events[type]({...extra,waitUntil:p=>work=p,respondWith:p=>work=p});return await work;};
 return{run,stores,cacheName,calls,messages,setWindows:value=>windows=value,get activated(){return activated;}};
}
test('manifest scope, icon dimensions and generated release match the public app',()=>{
 const m=JSON.parse(fs.readFileSync('manifest.webmanifest'));assert.equal(m.scope,'./');assert.equal(m.start_url,'./index.html');assert.equal(m.display,'standalone');assert.ok(m.icons.some(i=>i.purpose==='maskable'));
 for(const icon of m.icons){const p=fs.readFileSync(icon.src),[w,h]=icon.sizes.split('x').map(Number);assert.equal(p.readUInt32BE(16),w);assert.equal(p.readUInt32BE(20),h);}
 const shell=E.build('.',true);assert.ok(!shell.files.some(e=>/^(?:data\.js|ottelut-data\.js|yllapito|painijat|automaattihaku|tietovarasto|muutosjono)/.test(e.file)));assert.ok(shell.files.some(e=>e.file==='calendar.js'));
});
test('a partial or modified shell cannot replace the previous complete release',async()=>{
 const w=worker({broken:true});await assert.rejects(w.run('install'),/incomplete shell/);assert.equal(w.stores.has(w.cacheName),false);assert.ok([...w.stores.keys()].some(k=>k.endsWith('previous')));
});
test('private data, feedback and administration are never added to the shell cache',async()=>{
 const w=worker();await w.run('install');const before=[...w.stores.get(w.cacheName).keys()];
 for(const url of ['https://example.test/painijasivusto/data.js','https://example.test/painijasivusto/aineisto-manifest.json','https://example.test/painijasivusto/kattavuus.json','https://example.test/painijasivusto/calendar-manifest.json','https://example.test/painijasivusto/calendar-data.json','https://example.test/painijasivusto/tulokset/index.json','https://example.test/painijasivusto/tietovarasto/lahteet/a.gz','https://feedback.supabase.co/rest/v1/feedback'])assert.equal(await w.run('fetch',{request:{url,method:'GET',mode:'cors'}}),undefined);
 await w.run('fetch',{request:{url:'https://example.test/painijasivusto/yllapito.html',method:'GET',mode:'navigate'}});assert.deepEqual([...w.stores.get(w.cacheName).keys()],before);
});
test('an update never takes over a second open tab without its approval',async()=>{
 const w=worker();w.setWindows([{url:'https://example.test/painijasivusto/'},{url:'https://example.test/painijasivusto/index.html'}]);const source={postMessage:m=>w.messages.push(m)};
 await w.run('message',{data:{type:'PAINI_ACTIVATE_UPDATE'},source});assert.equal(w.activated,false);assert.equal(w.messages[0].type,'PAINI_UPDATE_OTHER_TABS');
 w.setWindows([{url:'https://example.test/painijasivusto/'}]);await w.run('message',{data:{type:'PAINI_ACTIVATE_UPDATE'},source});assert.equal(w.activated,true);
});

test('numbered public scripts are served from the verified offline shell',async()=>{
 const w=worker();await w.run('install');const before=w.calls.length;
 const response=await w.run('fetch',{request:{url:'https://example.test/painijasivusto/i18n.js?v=release',method:'GET',mode:'cors'}});
 assert.ok(response,'translation script must be handled offline');assert.equal(await response.text(),'translation');assert.equal(w.calls.length,before,'no network request is needed');
});
