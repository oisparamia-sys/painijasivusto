'use strict';
(function(root){
 const kinds=['info','maintenance','outage','update'],priorities=['normal','important','urgent'],targets=['all','home','results','bouts','clubs','calendar','kisat','profile'];
 function valid(value){
  if(value?.version!==2||!Array.isArray(value.notices)||value.notices.length>1000||!Number.isFinite(Date.parse(value.checkedAt)))return false;
  const ids=new Set();return value.notices.every(n=>{
   if(!n||typeof n.id!=='string'||!n.id||n.id.length>200||ids.has(n.id))return false;ids.add(n.id);
   return kinds.includes(n.kind)&&priorities.includes(n.priority)&&Array.isArray(n.targets)&&n.targets.length&&n.targets.length<=8&&n.targets.every(t=>targets.includes(t))&&Number.isFinite(Date.parse(n.publishAt))&&(!n.expiresAt||Number.isFinite(Date.parse(n.expiresAt))&&Date.parse(n.expiresAt)>Date.parse(n.publishAt))&&n.translations?.fi&&Object.entries(n.translations).every(([language,text])=>['fi','en','sv'].includes(language)&&typeof text?.title==='string'&&text.title.trim()&&text.title.length<=120&&typeof text.body==='string'&&text.body.length<=4000);
  });
 }
 function active(notices,now){return notices.filter(n=>(!n.publishAt||Date.parse(n.publishAt)<=now)&&(!n.expiresAt||Date.parse(n.expiresAt)>now)).sort((a,b)=>priorities.indexOf(b.priority)-priorities.indexOf(a.priority)||(Date.parse(b.publishAt)||0)-(Date.parse(a.publishAt)||0)||a.id.localeCompare(b.id));}
 function material(n){return JSON.stringify([n.kind,n.priority,[...new Set(n.targets)].sort(),n.publishAt,['fi','en','sv'].map(lang=>[lang,n.translations[lang]?.title||'',n.translations[lang]?.body||''])]);}
 async function fingerprint(n){const bytes=await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(material(n)));return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');}
 function roundedTime(value){const time=Date.parse(value);return Number.isFinite(time)?new Date(Math.round(time/300000)*300000):null;}
 function publication(value,language='fi',timeZone=Intl.DateTimeFormat().resolvedOptions().timeZone){const date=roundedTime(value);return date?new Intl.DateTimeFormat({fi:'fi-FI',en:'en-GB',sv:'sv-SE'}[language]||'fi-FI',{day:'numeric',month:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone,timeZoneName:'short'}).format(date):null;}
 const model={valid,active,material,fingerprint,roundedTime,publication};
 if(typeof module==='object'&&module.exports){module.exports=model;return;}

 const endpoint='https://wufqfkrcbduahtibktdi.supabase.co/rest/v1/rpc/paini_public_notices',key='sb_publishable_Ujrr8qyAJxSszBVeAeVIUA_FSOoScXO',cacheKey='paini-public-notices-v2',dismissKey='paini-notice-dismissals-v1';
 const lang=()=>root.PAINI_I18N?.language||'fi',t=(fi,en,sv)=>({fi,en,sv}[lang()]);
 const node=(tag,text,className)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(className)e.className=className;return e;};
 const labels={all:['Koko sivusto','Entire site','Hela webbplatsen'],home:['Etusivu','Home','Hem'],results:['Tulokset','Results','Resultat'],bouts:['Ottelut','Bouts','Matcher'],clubs:['Seurat','Clubs','Föreningar'],calendar:['Kalenteri','Calendar','Kalender'],kisat:['Kisat','Competitions','Tävlingar'],profile:['Painijaprofiilit','Wrestler profiles','Brottarprofiler']};
 const typeLabels={info:['Yleinen tiedote','Information','Information'],update:['Uusi päivitys','New update','Ny uppdatering'],maintenance:['Huoltotiedote','Maintenance','Underhåll'],outage:['Häiriötiedote','Service disruption','Driftstörning']};
 const priorityLabels={normal:['Tavallinen','Normal','Normal'],important:['Tärkeä','Important','Viktig'],urgent:['Kiireellinen','Urgent','Brådskande']};
 const label=values=>values[['fi','en','sv'].indexOf(lang())]||values[0];
 const symbols={all:'M4 4h16v16H4z M4 10h16 M10 10v10',home:'M3 11 12 3l9 8 M5 10v11h5v-6h4v6h5V10',results:'M7 3h10v3H7z M5 5H3v17h18V5h-2 M7 11h10 M7 16h10',bouts:'M5 5l14 14 M19 5 5 19 M3 9l6-6 M15 21l6-6',clubs:'M12 3 3 7v6c0 4 9 9 9 9s9-5 9-9V7z M7 10h10 M7 14h10',calendar:'M4 5h16v16H4z M8 2v6 M16 2v6 M4 10h16',kisat:'M7 3h10v7c0 6-10 6-10 0z M7 5H3v3c0 3 4 3 4 3 M17 5h4v3c0 3-4 3-4 3 M12 14v7 M8 21h8',profile:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 22v-3a8 8 0 0 1 16 0v3',info:'M12 10v8 M12 6v1 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',update:'m5 13 5 5 9-12 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',maintenance:'m14 7 3 3 4-4c2 6-3 10-7 8l-7 7-4-4 7-7C8 6 12 2 17 3z',outage:'M12 3 1 22h22z M12 9v6 M12 18v1',urgent:'M12 3 1 22h22z M12 9v6 M12 18v1'};
 function icon(name){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS(svg.namespaceURI,'path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');path.setAttribute('d',symbols[name]||symbols.info);svg.append(path);return svg;}

 const dialog=node('dialog',undefined,'service-notice-dialog');dialog.id='service-notice-dialog';dialog.translate=false;dialog.setAttribute('aria-labelledby','service-notice-title');dialog.setAttribute('aria-describedby','service-notice-body');
 const header=node('div',undefined,'service-notice-header'),art=node('div',undefined,'service-notice-art'),meta=node('div'),type=node('p',undefined,'service-notice-type'),priority=node('p',undefined,'service-notice-priority'),close=node('button','×','service-notice-close');close.id='service-notice-close';close.type='button';close.autofocus=true;meta.append(type,priority);header.append(art,meta,close);
 const scroller=node('div',undefined,'service-notice-content'),title=node('h2'),body=node('p'),tags=node('div',undefined,'service-notice-targets'),published=node('p',undefined,'service-notice-published');title.id='service-notice-title';body.id='service-notice-body';published.id='service-notice-published';scroller.append(title,body,tags,published);dialog.append(header,scroller);document.body.append(dialog);
 scroller.tabIndex=0;scroller.setAttribute('role','region');scroller.setAttribute('aria-labelledby',title.id);
 const history=node('section',undefined,'service-notice-history');history.id='service-notice-history';history.translate=false;const historyTitle=node('h3'),historyEmpty=node('p'),historyList=node('ul');history.append(historyTitle,historyEmpty,historyList);document.getElementById('home-notifications')?.append(history);
 historyTitle.tabIndex=-1;
 let data=null,fingerprints=new Map(),busy=false,boundary,serverOffset=0,authoritative=false,acceptGeneration=0,selection=null,returnFocus=null,painted='',listSignature='',listLimit=30,lastReceivedAt=0,latestCheckedAt=0;
 function readDismissals(){try{const saved=JSON.parse(localStorage.getItem(dismissKey)||'null');if(saved?.version===1&&Array.isArray(saved.items)&&saved.items.length<=2000)return new Map(saved.items.filter(n=>typeof n?.id==='string'&&n.id.length<=200&&/^[a-f0-9]{64}$/.test(n.fingerprint)).map(n=>[n.id,n.fingerprint]));}catch{}return new Map();}
 let dismissed=readDismissals();
 const current=()=>active(data?.notices||[],Date.now()+serverOffset),unread=()=>current().filter(n=>dismissed.get(n.id)!==fingerprints.get(n.id));
 function modalChanged(){document.documentElement.classList.toggle('notice-modal-open',dialog.open);root.dispatchEvent(new CustomEvent('paini-notice-modal-change',{detail:{open:dialog.open}}));}
 function endDialog(){
  selection=null;painted='';if(dialog.open)dialog.close();const focusedAfterClose=document.activeElement;modalChanged();if(unread().length)return;
  const previous=returnFocus,id=previous?.dataset.noticeId;returnFocus=null;
  requestAnimationFrame(()=>{if(dialog.open||!previous)return;const focused=document.activeElement;if(focused!==document.body&&focused!==previous&&focused!==focusedAfterClose&&focused?.getClientRects().length)return;const target=previous.isConnected?previous:id?[...history.querySelectorAll('button[data-notice-id]')].find(e=>e.dataset.noticeId===id)||historyTitle:null;if(target?.getClientRects().length)target.focus({preventScroll:true});});
 }
 function paint(n){
  const signature=fingerprints.get(n.id)+'|'+lang();if(signature===painted)return;painted=signature;
  const content=n.translations[lang()]||n.translations.fi;title.textContent=content.title;body.textContent=content.body;title.lang=body.lang=n.translations[lang()]?lang():'fi';dialog.dataset.kind=n.priority==='urgent'?'urgent':n.kind;dialog.dataset.noticeId=n.id;art.replaceChildren(icon(n.priority==='urgent'?'urgent':n.kind));type.textContent=label(typeLabels[n.kind]);priority.textContent=label(priorityLabels[n.priority]);close.setAttribute('aria-label',t('Sulje tiedote','Close notice','Stäng meddelandet'));
  tags.replaceChildren();for(const target of n.targets.includes('all')?['all']:[...new Set(n.targets)]){const tag=node('span',undefined,'service-notice-target');tag.append(icon(target),node('span',label(labels[target])));tags.append(tag);}
  const time=publication(n.publishAt,lang());if(time){const clock=node('time',time);clock.dateTime=n.publishAt;published.replaceChildren(document.createTextNode(t('Julkaistu ','Published ','Publicerat ')),clock);}else published.textContent=t('Julkaisuaikaa ei ole ilmoitettu.','Publication time is unavailable.','Publiceringstid saknas.');
 }
 function pump(){
  const notices=current();if(selection){const n=notices.find(n=>n.id===selection.id);if(!n||!selection.manual&&dismissed.get(n.id)===fingerprints.get(n.id))endDialog();else{selection.key=fingerprints.get(n.id);paint(n);if(dialog.open)return;}}
  if(document.hidden||document.querySelector('dialog[open]:not(#service-notice-dialog)'))return;
  if(!selection){const n=unread()[0];if(!n)return;selection={id:n.id,key:fingerprints.get(n.id),manual:false};}
  const n=notices.find(n=>n.id===selection.id);if(!n)return;paint(n);if(!returnFocus)returnFocus=document.activeElement;dialog.showModal();scroller.scrollTop=0;modalChanged();close.focus({preventScroll:true});
 }
 function renderHistory(){
  const notices=current(),signature=lang()+'|'+listLimit+'|'+notices.map(n=>n.id+':'+fingerprints.get(n.id)+':'+(dismissed.get(n.id)===fingerprints.get(n.id))).join('|');if(signature===listSignature)return;listSignature=signature;
  historyTitle.textContent=t('Palvelutiedotteet','Service notices','Servicemeddelanden');historyEmpty.textContent=t('Ei aktiivisia tiedotteita.','No active notices.','Inga aktiva meddelanden.');historyEmpty.hidden=!!notices.length;historyList.replaceChildren();
  for(const n of notices.slice(0,listLimit)){const li=node('li'),button=node('button'),text=n.translations[lang()]||n.translations.fi;button.type='button';button.dataset.noticeId=n.id;button.append(icon(n.priority==='urgent'?'urgent':n.kind),node('span',text.title));if(dismissed.get(n.id)!==fingerprints.get(n.id))button.append(node('span',t('Uusi','New','Nytt'),'service-notice-new'));button.addEventListener('click',()=>{returnFocus=button;selection={id:n.id,key:fingerprints.get(n.id),manual:true};painted='';pump();});li.append(button);historyList.append(li);}
  if(notices.length>listLimit){const li=node('li'),more=node('button',t('Näytä lisää tiedotteita','Show more notices','Visa fler meddelanden'));more.type='button';more.addEventListener('click',()=>{listLimit+=30;renderHistory();});li.append(more);historyList.append(li);}
 }
 function render(){
  clearTimeout(boundary);const now=Date.now()+serverOffset;let next=Infinity;for(const n of data?.notices||[]){const start=Date.parse(n.publishAt),end=Date.parse(n.expiresAt);if(start>now)next=Math.min(next,start);if(end>now)next=Math.min(next,end);}
  const previous=listSignature;renderHistory();pump();if(Number.isFinite(next))boundary=setTimeout(render,Math.min(2147483647,Math.max(1,next-now+10)));if(previous!==listSignature)root.dispatchEvent(new Event('paini-notices-change'));
 }
 function dismiss(){
  if(!selection)return;const latest=readDismissals();for(const [id,value]of dismissed)if(!latest.has(id))latest.set(id,value);latest.delete(selection.id);latest.set(selection.id,selection.key);const activeKeys=new Map(current().map(n=>[n.id,fingerprints.get(n.id)])),entries=[...latest];dismissed=new Map([...entries.filter(([id,value])=>activeKeys.get(id)===value),...entries.filter(([id,value])=>activeKeys.get(id)!==value).slice(-1000)]);try{localStorage.setItem(dismissKey,JSON.stringify({version:1,changeId:root.crypto.randomUUID(),items:[...dismissed].map(([id,fingerprint])=>({id,fingerprint}))}));}catch{/* Explicit choices still apply to this page when storage is blocked. */}
  endDialog();render();
 }
 close.addEventListener('click',dismiss);dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
 // Outside clicks never close the native dialog. An unrelated app-level close
 // does not silently count as consent or dismissal.
 dialog.addEventListener('close',()=>{modalChanged();setTimeout(pump,0);});document.addEventListener('close',()=>setTimeout(pump,0),true);
 async function accept(value,isLegacy=false,persist=true,received=true){
  if(!isLegacy){const stamp=Date.parse(value.checkedAt);if(stamp<latestCheckedAt)return;latestCheckedAt=stamp;}
  const mine=++acceptGeneration,entries=await Promise.all(value.notices.map(async n=>[n.id,await fingerprint(n)]));if(mine!==acceptGeneration||isLegacy&&authoritative)return;
  data=value;fingerprints=new Map(entries);if(!isLegacy){authoritative=true;if(received)lastReceivedAt=Date.now();if(persist)try{localStorage.setItem(cacheKey,JSON.stringify(value));}catch{}}render();
 }
 try{const saved=JSON.parse(localStorage.getItem(cacheKey)||'null');if(valid(saved)){authoritative=true;accept(saved,false,false,false);}}catch{}
 async function fallback(signal){
  if(authoritative)return;try{const r=await fetch('tiedotteet.json',{cache:'no-store',signal});if(!r.ok)return;const value=await r.json();if(value.version!==1||!Array.isArray(value.notices)||value.notices.length>1000)return;
   const notices=value.notices.filter(n=>n&&typeof n.message==='string'&&n.message.length<=2000&&(!n.expiresAt||Number.isFinite(Date.parse(n.expiresAt)))).map((n,index)=>({id:'legacy-'+index,kind:'info',priority:'normal',targets:['all'],publishAt:null,expiresAt:n.expiresAt||null,translations:{fi:{title:'Palvelutiedote',body:n.message},en:{title:'Service notice',body:typeof n.en==='string'?n.en:n.message},sv:{title:'Servicemeddelande',body:typeof n.sv==='string'?n.sv:n.message}}}));await accept({notices},true);
  }catch{}
 }
 async function refresh(force=true){
  if(!force)try{const saved=JSON.parse(localStorage.getItem(cacheKey)||'null');if(valid(saved)&&Date.parse(saved.checkedAt)>latestCheckedAt)await accept(saved,false,false);}catch{}
  render();if(busy||document.hidden||navigator.onLine===false||!force&&Date.now()-lastReceivedAt<30000)return;busy=true;const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000),started=Date.now();
  try{const r=await fetch(endpoint,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:'{}',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal});if(!r.ok)throw Error('notices');const value=await r.json();if(!valid(value))throw Error('shape');if(Date.parse(value.checkedAt)>=latestCheckedAt)serverOffset=Date.parse(value.checkedAt)-(started+Date.now())/2;await accept(value);
  }catch{await fallback(controller.signal);}finally{clearTimeout(timeout);busy=false;}
 }
 root.PAINI_NOTICES=Object.freeze({refresh,unread:()=>unread().length,isOpen:()=>dialog.open});
 root.addEventListener('storage',e=>{
  if(e.key===cacheKey&&e.newValue){try{const value=JSON.parse(e.newValue);if(valid(value))void accept(value,false,false);}catch{}return;}
  if(e.key===dismissKey||e.key===null){dismissed=readDismissals();if(selection&&dismissed.get(selection.id)===selection.key)selection.manual=false;render();}
 });
 root.addEventListener('paini-language-change',()=>{painted='';render();});for(const event of ['online','focus'])root.addEventListener(event,()=>refresh(false));document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh(false);});setInterval(()=>refresh(false),30000);refresh();
})(typeof window==='undefined'?globalThis:window);
