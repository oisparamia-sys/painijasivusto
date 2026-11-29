'use strict';
const VERSION='8aa2346f0eb880ed5f5d616658ef4a74331349e757c750d01c7ba43f2f397327',BASE=new URL('./',self.location.href),PREFIX='paini-shell-'+encodeURIComponent(BASE.pathname)+'-',CACHE=PREFIX+VERSION;
let assets;
const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(n=>n.toString(16).padStart(2,'0')).join('');
async function manifest(){
 if(assets)return assets;
 const response=await fetch(new URL('pwa-assets.json?v='+VERSION,BASE),{cache:'no-store'});if(!response.ok)throw Error('shell manifest');const value=await response.json();
 if(!Array.isArray(value.files)||!/^[a-f0-9]{64}$/.test(value.workerSha256||'')||await hash(new TextEncoder().encode(JSON.stringify(value.files)+'\n'+value.workerSha256))!==VERSION)throw Error('shell version');
 for(const entry of value.files)if(!/^[a-zA-Z0-9/_.,-]+$/.test(entry.file)||entry.file.split('/').some(p=>p==='..')||!/^[a-f0-9]{64}$/.test(entry.sha256))throw Error('shell path');
 assets=value.files;return assets;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const entries=await manifest(),cache=await caches.open(CACHE);
 try{for(const entry of entries){const url=new URL(entry.file,BASE),response=await fetch(url,{cache:'no-store'});if(!response.ok||await hash(await response.clone().arrayBuffer())!==entry.sha256)throw Error('incomplete shell');await cache.put(url,response);}}
 catch(error){await caches.delete(CACHE);throw error;}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const names=(await caches.keys()).filter(name=>name.startsWith(PREFIX)&&name!==CACHE);
 for(const name of names.slice(0,Math.max(0,names.length-1)))await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{if(event.data?.type!=='PAINI_ACTIVATE_UPDATE')return;event.waitUntil((async()=>{
 const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 if(windows.filter(client=>client.url.startsWith(BASE.href)).length>1){event.source?.postMessage({type:'PAINI_UPDATE_OTHER_TABS'});return;}
 await self.skipWaiting();
})());});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);if(request.method!=='GET'||url.origin!==BASE.origin||!url.pathname.startsWith(BASE.pathname))return;
 const relative=url.pathname.slice(BASE.pathname.length);
 if(request.mode==='navigate'){
  const publicPage=['','index.html','offline.html','tietosuoja.html'].includes(relative),file=relative||'index.html';
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   // The application shell always stays one complete, verified release.
   if(publicPage){const saved=await cache.match(new URL(file,BASE));if(saved)return saved;}
   try{return await fetch(request);}catch{return (await cache.match(new URL('offline.html',BASE)))||new Response('Ei verkkoyhteyttä',{status:503});}
  })());return;
 }
 // Data, archives, administration and remote feedback requests are excluded.
 // The app's data loader caches data only after its own SHA-256 validation.
 const staticFile=(relative==='manifest.webmanifest'||/^(?:[a-z0-9-]+\.(?:js|css)$|assets\/)/.test(relative))&&!['data.js','ottelut-data.js'].includes(relative);
 if(!staticFile)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE),saved=await cache.match(new URL(relative,BASE));if(saved)return saved;
  // A resource outside this release's allowlist is never added to the cache.
  const entries=await manifest().catch(()=>[]),entry=entries.find(e=>e.file===relative);if(!entry)return fetch(request);
  const response=await fetch(request);if(!response.ok||await hash(await response.clone().arrayBuffer())!==entry.sha256)return new Response('Sivustoversio ei täsmää',{status:503});
  await cache.put(new URL(relative,BASE),response.clone());return response;
 })());
});
