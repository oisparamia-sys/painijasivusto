'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../fresh-data.js'),'utf8');
const settle=async()=>{for(let i=0;i<12;i++)await new Promise(resolve=>setImmediate(resolve));};
function page({storage,browserCache,retryTimers}={}){
 let cacheAdapter;const events={},docEvents={},intervals=[],updates=[],restores=[],scrolls=[];let rev='old',offline=false,invalid=false,focused=false,resolveBundle;
 const notice={},status={dataset:{}},state={view:'bouts',bouts:{a:'painija-000001',b:'painija-000002',mode:'pair',scope:'source',page:2},results:{search:'Urho'},page:3};
 const io={manifest:async()=>{if(offline)throw Error();return {revision:rev};},bundle:async()=>{if(resolveBundle)await resolveBundle;if(invalid)throw Error();return {data:{version:1,competitions:[]},coverage:{}};},previous:async()=>({revision:"old"}),remember:async()=>{},clearMemory(){},file:async()=>'{"version":3}'};
 const api={snapshot:()=>({data:{},coverage:{}}),capture:()=>structuredClone(state),busy:()=>false,validate(){},update:async bundle=>updates.push(bundle),restore:async saved=>{restores.push(saved);return true;}};
 const window={localStorage:storage,caches:browserCache,scrollX:0,scrollY:720,PAINI_DATA_IO:{create:options=>{cacheAdapter=options.cache;return io}},PAINI_BOUTS:{isReady:()=>true},PainiRegistry:{validate(){}},addEventListener:(name,fn)=>events[name]=fn,dispatchEvent(){},scrollTo:value=>scrolls.push(value)};
 const document={currentScript:{src:'https://example.test/paini/fresh-data.js'},hidden:false,get activeElement(){return {matches:()=>focused};},querySelector:s=>s==='#data-refresh-status'?notice:s==='#status'?status:null,addEventListener:(name,fn)=>docEvents[name]=fn,createElement:()=>({remove(){}}),head:{append(script){if(script.src.includes('/script.js'))window.PAINI_PAGE_STATE=api;queueMicrotask(()=>script.onload());}}};
 vm.runInNewContext(source,{window,document,URL,navigator:{onLine:true},CustomEvent:class{constructor(type,options){this.type=type;this.detail=options.detail;}},Event:class{},setTimeout:(fn,ms)=>{if(retryTimers&&ms>=1000){const timer={fn,ms,unref(){}};retryTimers.push(timer);return timer;}return setTimeout(fn,ms);},clearTimeout:timer=>{if(timer?.fn){timer.cancelled=true;return;}clearTimeout(timer);},setInterval:(fn,ms)=>intervals.push({fn,ms}),requestAnimationFrame:fn=>queueMicrotask(fn),Date,Promise,crypto:{},TextEncoder,Response});
 return {io,window,cache:()=>cacheAdapter,api,events,document,docEvents,state,updates,restores,scrolls,intervals,notice,setRev:value=>rev=value,setOffline:(value=true)=>offline=value,setInvalid:(value=true)=>invalid=value,setFocus:value=>focused=value,delay:promise=>resolveBundle=promise};
}
test('checks every 15 minutes, on return and online without reloading unchanged data',async()=>{
 const p=page();await settle();assert.equal(p.intervals[0].ms,900000);await p.events.online();await p.events.online();assert.equal(p.updates.length,0);assert.equal(typeof p.docEvents.visibilitychange,'function');
});
test('new revision retains view, wrestler IDs, scopes, filters, page and scroll',async()=>{
 const p=page();await settle();p.setRev('new');await p.events.online();await settle();assert.equal(p.updates.length,1);assert.deepEqual(p.restores[0],p.state);assert.equal(p.scrolls[0].top,720);
});
test('state is captured after download and concurrent checks share the same update',async()=>{
 const p=page();await settle();let done;p.delay(new Promise(resolve=>done=resolve));p.setRev('new');const first=p.events.online(),second=p.events.online();p.state.results.search='Changed while loading';done();await Promise.all([first,second]);assert.equal(p.updates.length,1);assert.equal(p.restores[0].results.search,'Changed while loading');
});
test('typing defers application until blur and uses the latest input state',async()=>{
 const p=page();await settle();p.setRev('new');p.setFocus(true);await p.events.online();assert.equal(p.updates.length,0);p.state.results.search='Typed';p.setFocus(false);p.docEvents.focusout();await new Promise(resolve=>setTimeout(resolve,5));await settle();assert.equal(p.restores[0].results.search,'Typed');
});
test('offline or invalid publication keeps previously loaded data untouched',async()=>{
 for(const failure of ['setOffline','setInvalid']){const p=page();await settle();p.setRev('new');p[failure]();await p.events.online();assert.equal(p.updates.length,0);assert.equal(p.restores.length,0);assert.match(p.notice.textContent,/Aiemmat tiedot/);}
});
test('hidden tabs do not fetch or update',async()=>{
 const p=page();await settle();p.setRev('new');p.document.hidden=true;await p.events.online();assert.equal(p.updates.length,0);
});

test('a failed UI restore rolls the dataset back and keeps the prior accepted revision',async()=>{
 const p=page();await settle();p.setRev('new');let attempts=0;p.api.restore=async()=>++attempts>1;
 await p.events.online();assert.equal(p.updates.length,2);assert.deepEqual(p.updates[1].data,{});assert.match(p.notice.textContent,/Aiemmat tiedot/);
});
test('startup can fall back to a previously verified cached manifest',async()=>{
 const p=page();p.setOffline();await settle();assert.equal(typeof p.api.capture,'function');assert.match(p.notice.textContent,/Aiemmin ladatut/);
});

test('offline metadata remains readable if CacheStorage loses only its manifest pointer',async()=>{
 const data=new Map(),local=new Map(),storage={getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v)},browserCache={open:async()=>({match:async k=>data.has(k)?new Response(data.get(k)):undefined,put:async(k,v)=>data.set(k,await v.text())})};
 const p=page({storage,browserCache});await settle();const marker='https://example.test/paini/paini-last-manifest',text='{"version":2,"revision":"verified"}';
 await p.cache().put(marker,text);data.delete(marker);assert.equal(await p.cache().get(marker),text);assert.equal(local.get('paini-offline-manifest:/paini/'),text);
 assert.equal(await p.cache().get('https://example.test/paini/tulokset/missing.json'),undefined,'large data is not copied to localStorage');
});

test('offline readiness waits for the whole cache commit rather than visible data or a marker',async()=>{
 const p=page();let finish;p.io.remember=()=>new Promise(resolve=>finish=resolve);await settle();assert.equal(p.window.PAINI_OFFLINE_CACHE.state,'saving');assert.equal(typeof p.window.PAINI_PAGE_STATE.capture,'function');finish(true);await settle();assert.equal(p.window.PAINI_OFFLINE_CACHE.state,'ready');
});


test('a disappeared selected target opens its recovery message at the top instead of restoring an obsolete scroll position',async()=>{
 const p=page();await settle();p.api.needsScrollReset=()=>true;p.setRev('new');await p.events.online();await settle();assert.equal(p.updates.length,1);assert.equal(p.scrolls[0].top,0);assert.equal(p.scrolls[0].left,0);
});

test('returning online retries an incomplete offline snapshot without changing the displayed revision',async()=>{
 const p=page();let attempts=0;p.io.remember=async()=>++attempts>1;await settle();assert.equal(p.window.PAINI_OFFLINE_CACHE.state,'unavailable');
 await p.events.online();await settle();assert.equal(p.window.PAINI_OFFLINE_CACHE.state,'ready');assert.equal(attempts,2);assert.equal(p.updates.length,0);
});


test('a short server outage retries without a new focus, online event or manual reload',async()=>{
 const timers=[],p=page({retryTimers:timers});await settle();p.setRev('new');p.setOffline();await p.events.online();assert.match(p.notice.textContent,/Aiemmat tiedot/);assert.equal(p.updates.length,0);assert.equal(timers[0]?.ms,2000);p.setOffline(false);await timers[0].fn();await settle();assert.equal(p.updates.length,1);assert.equal(p.window.PAINI_DATA_ACCESS.current.revision,'new');assert.match(p.notice.textContent,/automaattisesti/);
});
test('startup fallback retries a restored server and invalid data remains rejected across bounded retries',async()=>{
 const timers=[],p=page({retryTimers:timers});p.setOffline();await settle();assert.match(p.notice.textContent,/Aiemmin ladatut/);assert.equal(timers[0]?.ms,2000);p.setOffline(false);p.setRev('new');p.setInvalid();await timers[0].fn();await settle();assert.equal(p.updates.length,0);assert.equal(timers[1]?.ms,10000);await timers[1].fn();await settle();assert.equal(timers[2]?.ms,30000);p.setInvalid(false);await timers[2].fn();await settle();assert.equal(p.updates.length,1);assert.equal(p.window.PAINI_DATA_ACCESS.current.revision,'new');
});
