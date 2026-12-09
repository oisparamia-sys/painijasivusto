'use strict';
const VERSION='4b8356e140a58b749328c6f54517e960c95a658d2049e6470a276c77ec3a9060',BASE=new URL('./',self.location.href),PREFIX='paini-shell-'+encodeURIComponent(BASE.pathname)+'-',CACHE=PREFIX+VERSION,META='paini-release-meta-'+encodeURIComponent(BASE.pathname),MARKER=new URL('paini-shell-manifest',BASE).href;
let assets,upgrading;const pins=new Map(),legacyNavigations=new Map();
const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(n=>n.toString(16).padStart(2,'0')).join('');
async function validManifest(value){
 if(!Array.isArray(value?.files)||!/^[a-f0-9]{64}$/.test(value.workerSha256||'')||await hash(new TextEncoder().encode(JSON.stringify(value.files)+'\n'+value.workerSha256))!==VERSION)throw Error('shell version');
 for(const entry of value.files)if(!/^[a-zA-Z0-9/_.,-]+$/.test(entry.file)||entry.file.split('/').some(p=>p==='..')||!/^[a-f0-9]{64}$/.test(entry.sha256))throw Error('shell path');
 return value;
}
async function manifest(){
 if(assets)return assets;const cache=await caches.open(CACHE),saved=await cache.match(MARKER);
 const response=saved||await fetch(new URL('pwa-assets.json?v='+VERSION,BASE),{cache:'no-store'});if(!response.ok)throw Error('shell manifest');
 const value=await validManifest(await response.json());assets=value.files;return assets;
}
const metaURL=id=>new URL('paini-release-meta/'+encodeURIComponent(id),BASE).href;
async function metadata(id){const r=await(await caches.open(META)).match(metaURL(id));return r?await r.json():null;}
async function writeMeta(id,value){await(await caches.open(META)).put(metaURL(id),Response.json(value));}
async function pin(id,value){if(!id)return;pins.set(id,value);await writeMeta('client:'+id,value);}
async function pinned(id){if(!id)return null;if(pins.has(id))return pins.get(id);const value=await metadata('client:'+id);if(value)pins.set(id,value);return value;}
const windows=async()=> (await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>c.url.startsWith(BASE.href));
const appWindows=async()=> (await windows()).filter(c=>['','index.html','offline.html','tietosuoja.html'].includes(new URL(c.url).pathname.slice(BASE.pathname.length)));
async function pinExisting(){
 const names=(await caches.keys()).filter(n=>n.startsWith(PREFIX)&&n!==CACHE),previous=names[names.length-1]?.slice(PREFIX.length)||VERSION;
 for(const client of await windows())if(!await pinned(client.id))await pin(client.id,{version:previous,protocol:0});
}
async function prune(){
 const keep=new Set([CACHE]);for(const c of await windows()){const p=await pinned(c.id);if(p?.version)keep.add(PREFIX+p.version);}
 const names=(await caches.keys()).filter(n=>n.startsWith(PREFIX)&&n!==CACHE);if(names.length)keep.add(names[names.length-1]);
 for(const name of names){const marker=await(await caches.open(name)).match(MARKER);if(!marker)keep.add(name);if(!keep.has(name))await caches.delete(name);}
}
async function verifyReady(){
 const entries=await manifest(),cache=await caches.open(CACHE);
 for(const entry of entries){const url=new URL(entry.file,BASE);let r=await cache.match(url);if(!r||await hash(await r.clone().arrayBuffer())!==entry.sha256){r=await fetch(url,{cache:'no-store'});if(!r.ok||await hash(await r.clone().arrayBuffer())!==entry.sha256)throw Error('incomplete shell');await cache.put(url,r);}}
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const entries=await manifest(),cache=await caches.open(CACHE);
 try{for(const entry of entries){const url=new URL(entry.file,BASE),r=await fetch(url,{cache:'no-store'});if(!r.ok||await hash(await r.clone().arrayBuffer())!==entry.sha256)throw Error('incomplete shell');await cache.put(url,r);}const r=await fetch(new URL('pwa-assets.json?v='+VERSION,BASE),{cache:'no-store'});if(!r.ok)throw Error('shell manifest');const value=await validManifest(await r.json());await cache.put(MARKER,Response.json(value));}
 catch(error){await caches.delete(CACHE);throw error;}
})()));
function prepare(client){return new Promise(resolve=>{
 const channel=new MessageChannel(),finish=value=>{clearTimeout(timer);channel.port1.close();resolve(value);},timer=setTimeout(()=>finish(false),2500);
 channel.port1.onmessage=e=>finish(e.data?.prepared===VERSION);try{client.postMessage({type:'PAINI_PREPARE_UPDATE',version:VERSION},[channel.port2]);}catch{finish(false);}
});}
function navigateLegacy(client){
 let navigation=legacyNavigations.get(client.id);if(navigation)return navigation;
 navigation=Promise.resolve().then(()=>client.navigate(client.url)).catch(()=>{}).finally(()=>{if(legacyNavigations.get(client.id)===navigation)legacyNavigations.delete(client.id);});
 legacyNavigations.set(client.id,navigation);return navigation;
}
async function migrateLegacyClients(){
 const pending=await metadata('pending:'+VERSION);if(!pending)return;
 await Promise.all((await appWindows()).map(async client=>{
  const p=await pinned(client.id);if(!p||p.version===VERSION||p.protocol===2||pending.prepared.includes(client.id))return;
  await navigateLegacy(client);
 }));
}
self.addEventListener('message',event=>{
 const message=event.data,source=event.source;if(!source?.url?.startsWith(BASE.href))return;
 if(message?.type==='PAINI_GET_RELEASE'||message?.type==='PAINI_CLIENT_HELLO'){
  event.waitUntil((async()=>{let p=await pinned(source.id);if(message.type==='PAINI_CLIENT_HELLO'){p={version:p?.version||VERSION,protocol:2};await pin(source.id,p);}event.ports?.[0]?.postMessage({version:VERSION,documentVersion:p?.version||VERSION});if(message.type==='PAINI_CLIENT_HELLO')await migrateLegacyClients();})());return;
 }
 if(message?.type!=='PAINI_ACTIVATE_UPDATE')return;
 try{event.ports?.[0]?.postMessage({type:'PAINI_ACTIVATION_ACK',version:VERSION});}catch{}
 if(!upgrading)upgrading=(async()=>{
  try{await verifyReady();await pinExisting();const clients=await appWindows(),prepared=await Promise.all(clients.map(prepare));await writeMeta('pending:'+VERSION,{source:source.id,prepared:clients.filter((_,i)=>prepared[i]).map(c=>c.id)});await self.skipWaiting();}
  catch{source.postMessage({type:'PAINI_UPDATE_FAILED',version:VERSION});upgrading=null;}
 })();event.waitUntil(upgrading);
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await pinExisting();const pending=await metadata('pending:'+VERSION);await self.clients.claim();
 if(pending)for(const client of await appWindows()){
  client.postMessage({type:'PAINI_APPLY_UPDATE',version:VERSION});const p=await pinned(client.id);
  // Bootstrap a new document even if the initiating legacy page misses its
  // controllerchange reload. Its hello owns and retries the remaining work.
  if(p?.version!==VERSION&&p?.protocol!==2&&!pending.prepared.includes(client.id)&&client.id!==pending.source)navigateLegacy(client);
 }
 // New documents finish legacy migration in a message event that awaits it.
 // Awaiting navigation here could deadlock its fetch on activation itself.
 await prune();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);if(request.method!=='GET'||url.origin!==BASE.origin||!url.pathname.startsWith(BASE.pathname))return;
 const relative=url.pathname.slice(BASE.pathname.length);
 if(request.mode==='navigate'){
  const publicPage=['','index.html','offline.html','tietosuoja.html'].includes(relative),file=relative||'index.html';
  event.respondWith((async()=>{const cache=await caches.open(CACHE);if(publicPage){try{let saved=await cache.match(new URL(file,BASE));if(!saved){const entry=(await manifest()).find(e=>e.file===file);saved=await fetch(new URL(file,BASE),{cache:'no-store'});if(!entry||!saved.ok||await hash(await saved.clone().arrayBuffer())!==entry.sha256)throw Error('shell mismatch');await cache.put(new URL(file,BASE),saved.clone());}await pin(event.resultingClientId,{version:VERSION,protocol:0});return saved;}catch{return(await cache.match(new URL('offline.html',BASE)))||new Response('Sivustoversiota ei voitu ladata. Tarkista verkkoyhteys.',{status:503});}}try{return await fetch(request);}catch{return(await cache.match(new URL('offline.html',BASE)))||new Response('Ei verkkoyhteyttä',{status:503});}})());return;
 }
 // Dataset versions have their own verified loader and are never upgraded here.
 const staticFile=(relative==='manifest.webmanifest'||/^(?:[a-z0-9-]+\.(?:js|css)$|assets\/)/.test(relative))&&!['data.js','ottelut-data.js'].includes(relative);if(!staticFile)return;
 event.respondWith((async()=>{
  const p=await pinned(event.clientId),version=p?.version||VERSION,cache=await caches.open(PREFIX+version),saved=await cache.match(new URL(relative,BASE));if(saved)return saved;
  // Never combine an old document with new release assets, including a tab
  // resuming after suspension while other tabs have already upgraded twice.
  if(version!==VERSION)return new Response('Sivustoversio ei täsmää. Päivitä tämä näkymä.',{status:503});
  const entries=await manifest().catch(()=>null);if(!entries)return new Response('Sivustoversion tarkistus epäonnistui',{status:503});const entry=entries.find(e=>e.file===relative);if(!entry)return fetch(request);
  const r=await fetch(request);if(!r.ok||await hash(await r.clone().arrayBuffer())!==entry.sha256)return new Response('Sivustoversio ei täsmää',{status:503});await cache.put(new URL(relative,BASE),r.clone());return r;
 })());
});
