"use strict";
(() => {
 const section=document.getElementById('pwa-install-options');if(!section)return;
 const $=id=>document.getElementById(id),base=new URL('.',document.currentScript.src),install=$('pwa-install'),status=$('pwa-install-status'),banner=$('pwa-update'),notice=$('pwa-settings-status'),buttons=[$('pwa-update-now'),$('pwa-settings-apply')].filter(Boolean),key='paini-pwa-update:'+base.pathname;
 let latestInstalling=null,initializing=null,prompt=null,registration=null,activating=false,reloading=false,current='',available='',activeVersion='',checking=null,browserOperation=null,activationRequest=null,last=0,activationTimer,activationRetryTimer,activationPort;
 const storage=name=>{try{return window[name];}catch{return null;}},local=storage('localStorage'),session=storage('sessionStorage');
 const get=(store,k)=>{try{return store.getItem(k);}catch{return null;}},put=(store,k,v)=>{try{store.setItem(k,v);}catch{}};
 const say=text=>{if(notice)notice.textContent=text;};
 const checkButton=$('pwa-check-updates'),timeKey='paini-pwa-last-check:'+base.pathname;let succeededAt=get(local,timeKey)||'';
 function checkedTime(){const node=$('pwa-last-check'),saved=succeededAt;if(!node)return;const value=Date.parse(saved||'');node.hidden=!Number.isFinite(value);if(!node.hidden)node.textContent='Viimeisin onnistunut tarkistus: '+new Intl.DateTimeFormat({fi:'fi-FI',en:'en-GB',sv:'sv-SE'}[window.PAINI_I18N?.language||'fi']||'fi-FI',{year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Helsinki'}).format(new Date(value));}
 function busy(value){if(checkButton){checkButton.disabled=value;if(value)checkButton.setAttribute('aria-busy','true');else checkButton.removeAttribute('aria-busy');}}
 function blocked(text){section.hidden=true;say(text);if(checkButton){checkButton.disabled=true;checkButton.title=text;}}
 checkedTime();window.addEventListener('paini-language-change',checkedTime);
 if(window.top!==window.self){blocked('Päivityksiä ei voi tarkistaa upotetussa näkymässä. Avaa sivusto omassa selaimessa.');return;}
 const ownWorker=worker=>{try{const url=new URL(worker?.scriptURL);return url.origin===base.origin&&url.pathname===new URL('sw.js',base).pathname;}catch{return false;}};
 function installed(){return window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}
 function showInstalled(){if(installed()){install.hidden=true;status.textContent='Sovellus on avattu kotinäytöstä.';}}
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();prompt=event;install.hidden=installed();});
 install.addEventListener('click',async()=>{if(!prompt)return;install.disabled=true;try{await prompt.prompt();await prompt.userChoice;prompt=null;install.hidden=true;}catch{status.textContent='Asennusta ei voitu käynnistää. Käytä selaimen omaa asennusvalikkoa.';}finally{install.disabled=false;}});
 window.addEventListener('appinstalled',()=>{prompt=null;install.hidden=true;status.textContent='Sovellus asennettu.';});showInstalled();
 if(!('serviceWorker'in navigator)||!window.isSecureContext){status.textContent='Tämä selain ei tue sovelluksen offline-asennusta. Voit silti käyttää sivustoa verkossa.';blocked('Tämä selain ei tue päivitystarkistusta. Avaa sivusto Safarissa tai Chromessa.');return;}
 function ask(worker,type){return new Promise(resolve=>{if(!worker){resolve(null);return;}const channel=new MessageChannel(),finish=value=>{clearTimeout(timer);channel.port1.close();resolve(value);},timer=setTimeout(()=>finish(null),2000);channel.port1.onmessage=e=>finish(e.data);try{worker.postMessage({type},[channel.port2]);}catch{finish(null);}});}
 function capture(target){
  const state=window.PAINI_PAGE_STATE?.capture(),draft=window.PAINI_FEEDBACK_DRAFT?.capture(),owned=new Set([...Object.keys(state?.results||{}),...Object.keys(state?.features?.fields||{}),...(state?.features?['club-style']:[]),...(draft?['feedback-message','feedback-category']:[])]);
  const fields={};for(const e of document.querySelectorAll('input[id],select[id],textarea[id]'))if(!['password','file','hidden','submit','button'].includes(e.type)&&!['language','theme','appearance','stats-consent'].includes(e.id)&&!e.closest('#home-customize')&&!owned.has(e.id)&&!(state?.calendar&&e.id.startsWith('calendar-'))&&!(state?.bouts&&/^bouts?-/.test(e.id)))fields[e.id]={value:e.value,checked:e.checked};
  put(session,key,JSON.stringify({target,time:Date.now(),state,feedbackDraft:draft,scroll:{left:scrollX,top:scrollY},fields,feedback:!!$('feedback-dialog')?.open,focus:document.activeElement?.id}));
 }
 function reloadTo(version){
  if(reloading||typeof version!=='string'||!/^[a-f0-9]{64}$/.test(version)||version===current)return;const guard=get(session,key+':reloaded');if(guard===version){say('Päivitys ei valmistunut. Aiempi näkymä säilytettiin. Yritä päivittää uudelleen.');return;}
  reloading=true;capture(version);put(session,key+':reloaded',version);location.reload();
 }
 async function restore(){
  let saved;try{saved=JSON.parse(get(session,key));}catch{}if(!saved||saved.target!==current||Date.now()-saved.time>10*60*1000)return;
  let attempts=0;const finish=async()=>{if(!window.PAINI_PAGE_STATE){if(++attempts<1800)setTimeout(finish,50);return;}
   try{
    let complete=!saved.state||await window.PAINI_PAGE_STATE.restore(saved.state);
    for(const[id,value]of Object.entries(saved.fields||{})){const e=$(id);if(!e||id==='stats-consent'||['password','file','hidden','submit','button'].includes(e.type))continue;if(e.tagName==='SELECT'&&![...e.options].some(o=>o.value===value.value))continue;if(e.value!==value.value||typeof value.checked==='boolean'&&e.checked!==value.checked){e.value=value.value;if(typeof value.checked==='boolean')e.checked=value.checked;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}}
    if(saved.feedbackDraft&&window.PAINI_FEEDBACK_DRAFT&&!window.PAINI_FEEDBACK_DRAFT.restore(saved.feedbackDraft))complete=false;
    if(saved.feedback&&$('feedback-dialog')&&!$('feedback-dialog').open)$('feedback-dialog').showModal();
    const focus=$(saved.focus);if(focus&&!focus.closest('[hidden]'))focus.focus({preventScroll:true});
    requestAnimationFrame(()=>requestAnimationFrame(()=>window.scrollTo({...saved.scroll,behavior:'instant'})));
    if(!complete)say('Päivitys valmistui. Kaikkia aiemman näkymän valintoja ei voitu palauttaa.');try{sessionStorage.removeItem(key);}catch{}
   }catch{say('Päivitys valmistui. Kaikkia aiemman näkymän valintoja ei voitu palauttaa.');}
  };finish();
 }
 async function identity(){if(!ownWorker(navigator.serviceWorker.controller))return;const info=await ask(navigator.serviceWorker.controller,'PAINI_CLIENT_HELLO');if(!info)return;
  activeVersion=info.version;if(!current){current=info.documentVersion||info.version;if($('pwa-current-version'))$('pwa-current-version').textContent=current.slice(0,12);restore();if(get(session,receipt)===current)showNotice(current,true);}
  if(info.version!==current){available=info.version;reloadTo(info.version);}
 }
 async function waiting(){
  const worker=registration?.waiting;if(!worker||!navigator.serviceWorker.controller)return;
  const info=await ask(worker,'PAINI_GET_RELEASE');if(registration?.waiting!==worker)return;available=info?.version||'waiting';say('Uusi versio saatavilla');if(info?.version)showNotice(available,false);scheduleUpdate();
 }
 // Only the foreground window initiates the shared, verified update.
 let idleTimer,interacting=false,composing=false;
 const receipt=key+':notice',closed=key+':closed',later=key+':later';
 function showNotice(version,done){
  if(!version||get(session,closed)===version||get(session,later)===version)return;
  put(session,receipt,version);
  $('pwa-update-now').hidden=true;
  $('pwa-update-later').hidden=done;
  $('pwa-update-message').textContent=done?'Sivusto on päivitetty.':'Sivusto päivittyy automaattisesti.';
  banner.hidden=false;
 }
 $('pwa-update-close').addEventListener('click',()=>{
  put(session,closed,get(session,receipt)||available);banner.hidden=true;
 });
 $('pwa-update-later').addEventListener('click',()=>{
  put(session,later,available);clearTimeout(idleTimer);banner.hidden=true;
 });
 function scheduleUpdate(){
  clearTimeout(idleTimer);
  if(!available||get(session,later)===available||!registration?.waiting||activating||reloading||document.hidden)return;
  idleTimer=setTimeout(()=>{
   if(!registration?.waiting||document.hidden||!document.hasFocus?.()||interacting||composing)return;
   if(document.readyState!=='complete'||$('feedback-dialog')?.open&&$('feedback-send')?.disabled){
    scheduleUpdate();return;
   }
   update();
  },2500);
  idleTimer?.unref?.();
 }
 for(const name of ['keydown','input','scroll','wheel','pointerdown','pointerup','pointercancel','compositionstart','compositionend']){
  document.addEventListener(name,()=>{
   if(name==='pointerdown')interacting=true;
   if(name==='pointerup'||name==='pointercancel')interacting=false;
   if(name==='compositionstart'||name==='compositionend')composing=name==='compositionstart';
   if(available&&!activating)scheduleUpdate();
  },{capture:true,passive:true});
 }
 window.addEventListener('blur',()=>{interacting=composing=false;clearTimeout(idleTimer);});
 function stopActivationRetry(){clearTimeout(activationRetryTimer);activationPort?.close();activationPort=null;}
 function recover(){clearTimeout(idleTimer);available='';stopActivationRetry();clearTimeout(activationTimer);activating=false;buttons.forEach(b=>b.disabled=false);$('pwa-update-status').textContent='Päivitys ei valmistunut. Aiempi versio on käytössä. Voit yrittää uudelleen.';say('Päivitys ei valmistunut. Aiempi versio on käytössä.');}
 function activate(){if(activating)return;try{sessionStorage.removeItem(key+':reloaded');}catch{}if(!registration?.waiting){if(activeVersion&&activeVersion!==current)reloadTo(activeVersion);else recover();return;}activating=true;buttons.forEach(b=>b.disabled=true);$('pwa-update-status').textContent='Päivitetään avoimet näkymät…';clearTimeout(activationTimer);activationTimer=setTimeout(recover,20000);const worker=registration.waiting;let attempts=0;
  const send=()=>{stopActivationRetry();if(!activating||registration.waiting!==worker)return;attempts++;const channel=new MessageChannel();activationPort=channel.port1;let acknowledged=false;
   channel.port1.onmessage=event=>{const value=event.data;if(value?.type!=='PAINI_ACTIVATION_ACK'||! /^[a-f0-9]{64}$/.test(value.version||'')||available!=='waiting'&&value.version!==available)return;acknowledged=true;stopActivationRetry();};
   try{worker.postMessage({type:'PAINI_ACTIVATE_UPDATE'},[channel.port2]);activationRetryTimer=setTimeout(()=>{if(!acknowledged&&attempts<3)send();else stopActivationRetry();},1500);}catch{recover();}
  };send();}
 function update(){
  if(activating||activationRequest)return activationRequest;
  // Native update jobs and activation share the browser's registration queue.
  // Finish the in-flight check before asking its verified waiting worker to activate.
  const operation=browserOperation?.result;
  if(!operation)return activate();
  buttons.forEach(b=>b.disabled=true);$('pwa-update-status').textContent='Päivitetään avoimet näkymät…';
  activationRequest=deadline(operation,20000).then(()=>{activationRequest=null;activate();},()=>{activationRequest=null;recover();});
  return activationRequest;
 }
 buttons.forEach(b=>b.addEventListener('click',update));
 window.addEventListener('storage',e=>{if(e.key===timeKey){succeededAt=e.newValue||'';checkedTime();}});
 navigator.serviceWorker.addEventListener('message',event=>{if(!ownWorker(event.source))return;const m=event.data;if(m?.type==='PAINI_PREPARE_UPDATE'&&typeof m.version==='string'&&/^[a-f0-9]{64}$/.test(m.version)){capture(m.version);event.ports?.[0]?.postMessage({prepared:m.version});}else if(m?.type==='PAINI_APPLY_UPDATE'){stopActivationRetry();clearTimeout(activationTimer);reloadTo(m.version);}else if(m?.type==='PAINI_UPDATE_FAILED'||m?.type==='PAINI_UPDATE_OTHER_TABS'){recover();}});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{stopActivationRetry();clearTimeout(activationTimer);identity().then(()=>{if(!available&&!registration?.waiting)say('Käytössäsi on uusin versio');});});
 function deadline(promise,ms){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Object.assign(Error('Päivitystarkistus aikakatkaistiin'),{name:'TimeoutError'})),ms);timer?.unref?.();Promise.resolve(promise).then(value=>{clearTimeout(timer);resolve(value);},error=>{clearTimeout(timer);reject(error);});});}
 function installedWorker(worker){if(!worker)return Promise.resolve();let listener;const promise=new Promise((resolve,reject)=>{listener=()=>{if(['installed','activated'].includes(worker.state))resolve();else if(worker.state==='redundant')reject(Error('Päivityksen eheystarkistus epäonnistui'));};worker.addEventListener('statechange',listener);listener();});return deadline(promise,60000).finally(()=>worker.removeEventListener('statechange',listener));}
 function ensureRegistration(){
  if(registration)return Promise.resolve(registration);if(initializing)return initializing;
  initializing=navigator.serviceWorker.getRegistration(base.href).then(existing=>existing?.scope===base.href?existing:navigator.serviceWorker.register(new URL('sw.js',base),{scope:base.pathname,updateViaCache:'none'})).then(value=>{
   registration=value;const observe=()=>{const worker=value.installing;if(!worker)return;latestInstalling=worker;say('Ladataan uutta sivustoversiota…');worker.addEventListener('statechange',()=>{if(worker.state==='installed')waiting();else if(worker.state==='redundant'&&navigator.serviceWorker.controller)recover();});};registration.addEventListener('updatefound',observe);observe();return value;
  }).finally(()=>{initializing=null;});return initializing;
 }
 function checkError(error){
  say(navigator.onLine===false?'Verkkoyhteyttä ei ole. Päivityksiä ei voitu tarkistaa.':error?.name==='TimeoutError'?(registration?.installing?'Päivitystä ladataan edelleen. Voit jatkaa nykyisen version käyttöä.':installed()?'Selaimen päivitysyhteys ei vastaa. Avaa vain tämä sovellus uudelleen. Muita ikkunoita ei tarvitse sulkea.':'Selaimen päivitysyhteys ei vastaa. Nykyinen versio säilyy käytössä. Voit yrittää uudelleen.'):error?.name==='SecurityError'||error?.name==='NotSupportedError'?'Tämä selain ei salli päivitystarkistusta. Avaa sivusto omassa selaimessa.':'Päivityksiä ei voitu tarkistaa. Yritä uudelleen. Nykyinen versio säilyy käytössä.');
 }
 function browserCheck(value,manual=false){
  if(browserOperation)return browserOperation;
  const previousInstalling=latestInstalling,task={};
  // A UI deadline cannot cancel a native update. Keep its ownership until the
  // actual browser operation ends, including after a timeout or window return.
  task.update=Promise.resolve().then(()=>value.installing||value.waiting&&!manual||activating?undefined:value.update());
  task.result=task.update.then(async()=>{
   await installedWorker(value.installing||(latestInstalling!==previousInstalling?latestInstalling:null));
   if(!value.waiting&&!value.active)await deadline(navigator.serviceWorker.ready,60000);
   await identity();await waiting();
   if(value.waiting){available=available||'waiting';say('Uusi versio saatavilla');}
   else{const info=await ask(value.active||navigator.serviceWorker.controller,'PAINI_GET_RELEASE');if(!info||typeof info.version!=='string'||!/^[a-f0-9]{64}$/.test(info.version))throw Error('Version tarkistus ei valmistunut');if(current&&info.version!==current){available=info.version;say('Uusi versio saatavilla');}else{available='';$('pwa-settings-apply').hidden=true;say('Käytössäsi on uusin versio');}}
   succeededAt=new Date().toISOString();put(local,timeKey,succeededAt);checkedTime();
  });
  browserOperation=task;
  const clear=()=>{if(browserOperation===task)browserOperation=null;};
  task.result.then(clear,error=>{clear();if(!checking&&!activating)checkError(error);});
  return task;
 }
 async function check(force=false,manual=false,initial=false){
  if(activating||activationRequest){if(manual)say('Päivitetään avoimet näkymät…');return activationRequest;}
  if(checking){if(manual)say('Tarkistus on jo käynnissä…');return checking;}
  if(document.hidden&&!manual&&!initial||!force&&Date.now()-last<60000)return;
  last=Date.now();say('Tarkistetaan päivityksiä…');busy(true);
  checking=(async()=>{try{
   const value=await deadline(ensureRegistration(),15000);await identity();const task=browserCheck(value,manual);await deadline(task.update,20000);await task.result;
  }catch(error){checkError(error);}
  })().finally(()=>{checking=null;busy(false);});return checking;
 }
 checkButton?.addEventListener('click',()=>{put(session,later,'');return check(true,true);});check(true,false,true);
 window.addEventListener('paini-offline-cache',event=>{const n=$('pwa-offline-status');if(n)n.textContent=event.detail?.saved?'Kilpailutulokset ja ottelut on tallennettu tähän selaimeen offline-käyttöä varten.':'Kaikkea aineistoa ei voitu tallentaa tähän selaimeen. Aiempi kokonainen offline-aineisto säilytettiin, jos sellainen oli ladattu.';});
 window.addEventListener('online',()=>check(true));window.addEventListener('focus',()=>check(true));document.addEventListener('visibilitychange',()=>{if(!document.hidden)check(true);});setInterval(()=>check(),15*60*1000);
})();
