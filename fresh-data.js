"use strict";
(() => {
 const base=new URL('.',document.currentScript.src),notice=document.querySelector('#data-refresh-status'),status=document.querySelector('#status');
 let active=null,checking=null,starting=null,lastCheck=-Infinity,pending=null,retryTimer=null,retryAttempt=0;
 function clearRetry(){if(retryTimer!==null)clearTimeout(retryTimer);retryTimer=null;retryAttempt=0;}
 function retry(){
  if(retryTimer!==null)return;
  const delays=[2000,10000,30000,60000,300000],delay=delays[Math.min(retryAttempt++,delays.length-1)];
  retryTimer=setTimeout(()=>{retryTimer=null;if(document.hidden||navigator.onLine===false){retry();return;}return check(true);},delay);
  retryTimer?.unref?.(); // Browser timers are numbers; Node regression timers must not keep tests alive.
 }
 const setNotice=text=>{if(notice)notice.textContent=text;};
 const failureNotice=error=>error?.code==='PREVIEW_AUTH'?'Testiversion avaus on vanhentunut. Avaa testiversio minin omalla avauspainikkeella. Aiemmat tiedot säilyvät käytössä.':window.PAINI_PRIVATE_PREVIEW?'Minin testipalvelimeen ei saada yhteyttä. Aiemmat tiedot ovat käytössä. Yhteyttä yritetään uudelleen automaattisesti.':'Uusia tietoja ei voitu ladata. Aiemmat tiedot ovat käytössä.';
 async function request(url,options={}){
  const controller=new AbortController(),timeout=new URL(url,base).pathname.endsWith('aineisto-manifest.json')?15000:300000,timer=setTimeout(()=>controller.abort(),timeout);
  try{const response=await fetch(url,{...options,signal:controller.signal});if(!response.ok)clearTimeout(timer);if(window.PAINI_PRIVATE_PREVIEW&&[401,403].includes(response.status))throw Object.assign(Error('Testiversion avaus on vanhentunut'),{code:'PREVIEW_AUTH'});
   const read=method=>async()=>{try{return await response[method]();}finally{clearTimeout(timer);}};
   return {ok:response.ok,text:read('text'),json:read('json')};
  }catch(error){clearTimeout(timer);throw error;}
 }
 const pointer=new URL('paini-last-manifest',base).href,offlineKey='paini-offline-manifest:'+base.pathname;
 const reference=()=>{try{return window.localStorage?.getItem(offlineKey)||undefined;}catch{return undefined;}};
 const cache={
  async get(key){
   try{const store=await window.caches?.open('paini-data-v1'),response=await store?.match(key);if(response)return await response.text();}
   catch(error){if(key!==pointer)throw error;}
   return key===pointer?reference():undefined;
  },
  async put(key,text){
   const store=await window.caches?.open('paini-data-v1');await store?.put(key,new Response(text));
   // IO writes this pointer only after verifying every required cached body.
   // Keep the small reference separately; large data remains in CacheStorage.
   if(key===pointer)try{window.localStorage?.setItem(offlineKey,text);}catch{}
  },
  async prune(keys){const store=await window.caches?.open('paini-data-v1');if(store)for(const request of await store.keys())if(!keys.includes(request.url))await store.delete(request);}
 };
 const hash=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))).map(n=>n.toString(16).padStart(2,'0')).join('');
 const scripts=new Map();
 function load(file){if(file==='site-utils.js'&&window.PAINI_UTILS||file==='search-assist.js'&&window.PAINI_SEARCH_ASSIST)return Promise.resolve();if(scripts.has(file))return scripts.get(file);const promise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL(file+'?v=20261213-notices-i18n1',base).href;script.onload=resolve;script.onerror=()=>{scripts.delete(file);script.remove();reject(Error(file));};document.head.append(script);});scripts.set(file,promise);return promise;}
 let io;
 async function remember(manifest){
  window.PAINI_OFFLINE_CACHE={state:'saving',revision:manifest.revision};
  const saved=await io.remember(manifest);
  window.PAINI_OFFLINE_CACHE={state:saved?'ready':'unavailable',revision:manifest.revision};
  window.dispatchEvent(new CustomEvent('paini-offline-cache',{detail:{saved}}));
 }

 function canApply(){return !document.hidden&&!document.querySelector('dialog[open]')&&!document.activeElement?.matches('input,textarea,select,[contenteditable=true]')&&!window.PAINI_PAGE_STATE?.busy();}
 async function applyPending(){
  if(!pending||!canApply())return;
  const {manifest,bundle}=pending;
  // Capture the user's state only after all downloads, so typing/navigation during a download survives.
  const state=window.PAINI_PAGE_STATE.capture(),scroll={left:window.scrollX,top:window.scrollY};
  const previous=window.PAINI_PAGE_STATE.snapshot(),previousManifest=active;
  try{
   window.PAINI_PAGE_STATE.update(bundle);window.PAINI_DATA_ACCESS.current=manifest;
   if(state&&!await window.PAINI_PAGE_STATE.restore(state))throw Error('Käyttötilaa ei voitu palauttaa');
  }catch(error){
   window.PAINI_DATA_ACCESS.current=previousManifest;window.PAINI_PAGE_STATE.update(previous);if(state)await window.PAINI_PAGE_STATE.restore(state);pending=null;throw error;
  }
  active=manifest;pending=null;clearRetry();io.clearMemory();await remember(active);
  const restoredScroll=window.PAINI_PAGE_STATE.needsScrollReset?.()?{left:0,top:0}:scroll;
  requestAnimationFrame(()=>requestAnimationFrame(()=>window.scrollTo({...restoredScroll,behavior:'instant'})));
  window.dispatchEvent(new Event('paini-data-ready'));setNotice('Tiedot päivittyvät automaattisesti.');
 }
 async function check(force=false){
  if(starting)return starting;if(!active)return start();if(!window.PAINI_PAGE_STATE)return;if(checking)return checking;
  if(document.hidden||!force&&Date.now()-lastCheck<15000)return;
  lastCheck=Date.now();checking=(async()=>{
   try{if(pending){await applyPending();if(pending)retry();return;}const manifest=await io.manifest();if(manifest.revision===active.revision){clearRetry();if(window.PAINI_OFFLINE_CACHE?.state!=='ready'||window.PAINI_OFFLINE_CACHE?.revision!==active.revision)await remember(active);setNotice('Tiedot päivittyvät automaattisesti.');return;}
    const bundle=await io.bundle(manifest,!!window.PAINI_BOUTS?.isReady());window.PainiRegistry.validate(bundle.data);
    window.PAINI_PAGE_STATE.validate(bundle);pending={manifest,bundle};await applyPending();if(pending)retry();
   }catch(error){setNotice(failureNotice(error));retry();}
  })().finally(()=>{checking=null;});return checking;
 }
 async function start(){
  if(starting)return starting;
  starting=(async()=>{
   if(status){status.hidden=false;status.textContent='Ladataan tuloksia…';}
   try{
    if(!io){await load('data-access.js');io=window.PAINI_DATA_IO.create({base,fetch:request,hash,cache});}
    // Existing cached data remains a fallback if a network request or a partial Pages publication fails.
    let manifest,bundle,usingPrevious=false,fallbackError;
    const preview=manifest=>{if(!manifest.files?.home)return;load('home-preview.js').then(()=>io.file(manifest,'home')).then(text=>window.PAINI_HOME_PREVIEW?.render(JSON.parse(text))).catch(()=>{});};
    try{manifest=await io.manifest();preview(manifest);bundle=await io.bundle(manifest);}catch(error){fallbackError=error;manifest=await io.previous();if(!manifest)throw error;preview(manifest);bundle=await io.bundle(manifest);usingPrevious=true;}
    await load('athlete-registry.js');window.PainiRegistry.validate(bundle.data);
    window.PAINI_SHARED_DATA=bundle.data;window.PAINI_COVERAGE=bundle.coverage;
    window.PAINI_DATA_ACCESS={current:manifest,bouts:async()=>JSON.parse(await io.file(window.PAINI_DATA_ACCESS.current,'bouts'))};
    for(const file of ['site-utils.js','search-assist.js','site-metrics.js','notifications.js','home-settings.js','site-features.js','script.js'])await load(file);
    if(!window.PAINI_PAGE_STATE?.capture||!window.PAINI_PAGE_STATE?.restore||!window.PAINI_PAGE_STATE?.validate)throw Error('Sovelluksen alustus ei valmistunut');
    if(status){status.hidden=true;status.textContent='';delete status.dataset.kind;}
    active=manifest;io.clearMemory();await remember(active);window.dispatchEvent(new Event('paini-data-ready'));
    setNotice(usingPrevious?(fallbackError?.code==='PREVIEW_AUTH'?failureNotice(fallbackError):'Aiemmin ladatut tiedot ovat käytössä.'):'Tiedot päivittyvät automaattisesti.');if(usingPrevious)retry();else clearRetry();
   }catch(error){console.error('Painija: sivun alustus epäonnistui: '+error?.name+': '+error?.message);if(status){status.hidden=false;status.dataset.kind='error';status.textContent=navigator.onLine===false?'Verkkoyhteyttä ei ole, eikä tätä aineistoa ole vielä tallennettu. Yhdistä internetiin ja avaa sivu uudelleen.':'Sivua ei voitu käynnistää. Päivitä sivu ja tarkista verkkoyhteys. Latausta yritetään uudelleen yhteyden palattua.';}retry();}
  })().finally(()=>{starting=null;});return starting;
 }
 // Legacy cached HTML must not retain a manual refresh button or public comparison navigation.
 document.querySelector('#refresh-data')?.remove();document.querySelector('#nav-compare')?.remove();
 window.addEventListener('focus',()=>check());window.addEventListener('online',()=>check(true));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});
 document.addEventListener('focusout',()=>setTimeout(()=>{if(pending)check(true);},0));
 window.addEventListener('pageshow',event=>{if(event.persisted)check(true);});
 setInterval(()=>{if(!document.hidden)check();},15*60*1000);
 start();
})();
