"use strict";
(() => {
 const C=window.PAINI_CALENDAR_CORE,$=id=>document.getElementById(id),view=$('calendar-view');if(!view)return;
 const base=new URL('.',document.currentScript.src),status=$('calendar-status'),dialog=$('calendar-event-dialog');
 let data=null,activeRevision=null,loading=null,lastCheck=0,opener=null,pendingData=null,loaded=false;
 const route=()=>new URLSearchParams(location.hash.slice(1));
 let selected=C.month(route().get('kuukausi'))?route().get('kuukausi'):C.today().slice(0,7);
 let suggestions;
 const hashFor=()=>new URLSearchParams({nakyma:'calendar',kuukausi:selected}).toString();
 const language=()=>window.PAINI_I18N?.language||$('language')?.value||'fi';
 const locale=()=>({fi:'fi-FI',en:'en-GB',sv:'sv-SE'}[language()]||'fi-FI');
 const text=(fi,en,sv)=>({fi,en,sv}[language()]||fi);
 const translatedKinds={en:{regional:'Regional championships',kll:'School championships',international:'International tournaments',sm:'Finnish championships',pm:'Nordic championships',em:'European championships',mm:'World championships',cup:'Cup events',competition:'Competitions','women-competition':"Women's competitions",camp:'Camps','boys-camp':"Boys’ camps",'girls-camp':"Girls’ camps",'women-camp':"Women's wrestling camps",'youth-camp':'Youth camps',course:'Courses',meeting:'Meetings',other:'Other events'},sv:{regional:'Region- och distriktsmästerskap',kll:'Skolmästerskap',international:'Internationella turneringar',sm:'FM-tävlingar',pm:'Nordiska mästerskap',em:'EM-tävlingar',mm:'VM-tävlingar',cup:'Cuptävlingar',competition:'Tävlingar','women-competition':'Damtävlingar',camp:'Läger','boys-camp':'Pojkläger','girls-camp':'Flickläger','women-camp':'Läger för dambrottning','youth-camp':'Barn- och ungdomsläger',course:'Utbildningar',meeting:'Möten',other:'Övriga evenemang'}};
 const kindLabel=key=>translatedKinds[language()]?.[key]||C.categories[key];
 const day=value=>new Date(value+'T12:00:00Z');
 const monthLabel=value=>new Intl.DateTimeFormat(locale(),{month:'long',year:'numeric',timeZone:'UTC'}).format(day(value+'-15'));
 const node=(tag,value,cls)=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n;};
 const formatRange=e=>e.start===e.end?new Intl.DateTimeFormat(locale(),{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'}).format(day(e.start)):new Intl.DateTimeFormat(locale(),{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'}).formatRange(day(e.start),day(e.end));
 function setStatus(value,error=false){status.hidden=!value;status.textContent=value;status.dataset.kind=error?'error':'';$('calendar-retry').hidden=!error;}
 function render(){
  $('calendar-month-title').textContent=monthLabel(selected);$('calendar-today').textContent=text('Tämä kuukausi','This month','Denna månad');
  if(!data)return;
  $('calendar-type').translate='no';for(const option of $('calendar-type').options)option.textContent=option.value?kindLabel(option.value):text('Kaikki tapahtumat','All events','Alla evenemang');
  const list=$('calendar-events'),query=$('calendar-search').value,category=$('calendar-type').value;
  const rows=C.events(data,selected,{query,category,matches:window.PAINI_UTILS?.matchesCompetitionQuery});list.replaceChildren();
  const available=C.months(data);$('calendar-prev').disabled=selected<=available[0];$('calendar-next').disabled=selected>=available.at(-1);
  const picker=$('calendar-month');if([...picker.options].map(o=>o.value).join('|')!==available.join('|')){picker.replaceChildren(...available.map(m=>new Option(monthLabel(m),m)));if(!available.includes(selected))picker.add(new Option(monthLabel(selected),selected));}else for(const option of picker.options)option.textContent=monthLabel(option.value);picker.value=selected;
  $('calendar-count').textContent=rows.length+' '+text(rows.length===1?'tapahtuma':'tapahtumaa',rows.length===1?'event':'events','evenemang');
  $('calendar-empty').hidden=!!rows.length;$('calendar-empty').textContent=query||category?text('Näillä rajauksilla ei löytynyt tapahtumia. Kokeile toista hakua tai poista rajaus.','No events match these filters. Try another search.','Inga evenemang matchar filtren. Prova en annan sökning.'):C.covered(data,selected)?text('Tälle kuukaudelle ei ole ilmoitettu tapahtumia Painiliiton kalenterissa.','No events are listed for this month in the federation calendar.','Inga evenemang är anmälda för denna månad i förbundets kalender.'):text('Tältä kuukaudelta ei ole vielä vahvistettua kalenteriaineistoa.','Calendar data has not been confirmed for this month.','Kalenderuppgifterna för denna månad har ännu inte bekräftats.');
  const fragment=document.createDocumentFragment();for(const e of rows){
   const li=node('li'),button=node('button',undefined,'calendar-event');button.type='button';button.dataset.eventId=e.id;button.setAttribute('aria-haspopup','dialog');
   const visibleStart=e.start.slice(0,7)<selected?selected+'-01':e.start,number=node('span',undefined,'calendar-event-date');number.append(node('strong',String(day(visibleStart).getUTCDate())),node('small',new Intl.DateTimeFormat(locale(),{weekday:'short',timeZone:'UTC'}).format(day(visibleStart))));
   const icon=document.createElement('img');icon.src=new URL('assets/calendar/'+e.category+'.webp',base).href;icon.alt='';icon.width=72;icon.height=72;icon.loading='lazy';icon.decoding='async';
   const content=node('span',undefined,'calendar-event-body'),kind=node('span',kindLabel(e.category),'calendar-kind');kind.translate='no';content.append(kind);const title=node('strong',e.title,'calendar-event-title');title.translate='no';content.append(title);
   const where=node('span',e.location||text('Paikkaa ei ilmoitettu','Location not announced','Plats ej angiven'),'calendar-event-location');where.translate='no';content.append(where);
   if(e.start!==e.end)content.append(node('span',(e.start.slice(0,7)<selected?text('Jatkuu · ','Continues · ','Fortsätter · '):'')+formatRange(e),'calendar-event-range'));
   if(e.status!=='scheduled')content.append(node('span',statusLabel(e.status),'calendar-event-state'));
   button.append(number,icon,content,node('span','›','calendar-chevron'));button.addEventListener('click',()=>showEvent(e.id,button));li.append(button);fragment.append(li);
  }list.append(fragment);view.dataset.loaded='true';
 }
 const statusLabel=state=>({cancelled:text('Peruttu','Cancelled','Inställt'),postponed:text('Siirretty – tarkista lähde','Postponed – check source','Flyttat – kontrollera källan'),removed:text('Poistunut lähdekalenterista – tarkista järjestäjältä','Removed from source – check with organiser','Borttaget från källan – kontrollera med arrangören')}[state]||'');
 function showEvent(id,button){
  const e=data?.events.find(e=>e.id===id);if(!e)return;opener=button||null;dialog.dataset.eventId=id;
  $('calendar-event-title').textContent=e.title;$('calendar-event-kind').translate='no';$('calendar-event-kind').textContent=kindLabel(e.category);$('calendar-event-image').src=new URL('assets/calendar/'+e.category+'.webp',base).href;
  $('calendar-event-date').textContent=formatRange(e);$('calendar-event-place').textContent=e.location||text('Paikkaa ei ilmoitettu','Location not announced','Plats ej angiven');
  $('calendar-event-tags').textContent=e.tags.join(' · ');$('calendar-event-description').textContent=e.description||text('Lisätiedot ja mahdolliset muutokset löytyvät tapahtuman alkuperäiseltä sivulta.','See the original event page for further information and changes.','Mer information och eventuella ändringar finns på evenemangets originalsida.');
  $('calendar-event-state').hidden=e.status==='scheduled';$('calendar-event-state').textContent=statusLabel(e.status);
  const links=$('calendar-event-links');links.replaceChildren();for(const link of e.links){const a=node('a',link.label);a.href=C.url(link.href);a.target='_blank';a.rel='noopener noreferrer';links.append(a);}
  $('calendar-event-no-invitation').hidden=e.links.some(l=>/kutsu|invitation|inbjudan/i.test(l.label));
  const original=$('calendar-event-source');original.href=e.sourceUrl;
  if(!dialog.open)dialog.showModal();$('calendar-event-close').focus({preventScroll:true});
 }
 async function digest(value){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))).map(n=>n.toString(16).padStart(2,'0')).join('');}
 async function cacheGet(file){try{const cache=await window.caches?.open('paini-calendar-v1');return (await cache?.match(new URL(file,base).href))?.text();}catch{return null;}}
 async function cachePut(file,value){try{const cache=await window.caches?.open('paini-calendar-v1');if(!cache)return false;await cache.put(new URL(file,base).href,new Response(value));return true;}catch{return false;}}
 async function remember(manifest,raw){
  // A single local snapshot also survives browsers that discard CacheStorage on reload.
  try{localStorage.setItem('paini-calendar-v1',JSON.stringify({manifest,raw}));}catch{}
  let previous;try{previous=JSON.parse(await cacheGet('calendar-manifest'));}catch{}
  if(!await cachePut('calendar-data-'+manifest.sha256,raw))return;
  if(!await cachePut('calendar-manifest',JSON.stringify(manifest)))return;
  try{const cache=await window.caches.open('paini-calendar-v1'),keep=new Set(['calendar-manifest','calendar-data-'+manifest.sha256,...(previous?.sha256?['calendar-data-'+previous.sha256]:[])].map(key=>new URL(key,base).href));for(const key of await cache.keys())if(!keep.has(key.url))await cache.delete(key);}catch{}
 }
 function accept(bundle){
  if(loaded&&(dialog.open||document.activeElement?.matches('#calendar-view input,#calendar-view select'))){pendingData=bundle;return;}
  data=bundle.data;activeRevision=bundle.revision;loaded=true;pendingData=null;
  const previous=$('calendar-type').value;const types=new Set(data.events.map(e=>e.category));$('calendar-type').replaceChildren(new Option(text('Kaikki tapahtumat','All events','Alla evenemang'),''),...Object.entries(C.categories).filter(([key])=>types.has(key)).map(([key,label])=>new Option(kindLabel(key),key)));$('calendar-type').value=previous;
  render();
 }
 async function readNetwork(file,cache,timeout){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);try{const response=await fetch(new URL(file,base),{cache,signal:controller.signal});if(!response.ok)throw Error('network');return await response.text();}finally{clearTimeout(timer);}}
 async function load(force=false){
  if(loading)return loading;if(loaded&&!force)return;if(force&&Date.now()-lastCheck<15000)return;
  lastCheck=Date.now();if(!loaded)setStatus(text('Ladataan kisakalenteria…','Loading calendar…','Laddar kalendern…'));
  loading=(async()=>{try{
   const manifest=JSON.parse(await readNetwork('calendar-manifest.json','no-store',20000));if(manifest.version!==1||manifest.file!=='calendar-data.json'||!/^[a-f0-9]{64}$/.test(manifest.sha256||''))throw Error('manifest');if(manifest.sha256===activeRevision){setStatus('');return;}
   const raw=await readNetwork(manifest.file+'?v='+manifest.sha256,'no-cache',30000);if(await digest(raw)!==manifest.sha256)throw Error('hash');const parsed=C.validate(JSON.parse(raw));accept({data:parsed,revision:manifest.sha256});await remember(manifest,raw);setStatus('');
  }catch{
   if(!loaded){
    const snapshots=[];try{const manifest=JSON.parse(await cacheGet('calendar-manifest'));snapshots.push({manifest,raw:await cacheGet('calendar-data-'+manifest?.sha256)});}catch{}
    try{snapshots.push(JSON.parse(localStorage.getItem('paini-calendar-v1')));}catch{}
    for(const snapshot of snapshots){try{const {manifest,raw}=snapshot;if(!/^[a-f0-9]{64}$/.test(manifest?.sha256||'')||!raw||await digest(raw)!==manifest.sha256)continue;accept({data:C.validate(JSON.parse(raw)),revision:manifest.sha256});break;}catch{}}
   }
   setStatus(loaded?text('Uusia tietoja ei voitu hakea. Aiemmin ladattu kalenteri on käytössä.','Could not check for updates. Previously loaded events are available.','Uppdateringen misslyckades. Den tidigare kalendern är tillgänglig.'):text('Kisakalenteria ei voitu ladata. Tarkista yhteys ja yritä uudelleen.','Calendar could not be loaded. Check your connection and try again.','Kalendern kunde inte laddas. Kontrollera anslutningen och försök igen.'),true);
  }})().finally(()=>{loading=null;});return loading;
 }
 function setMonth(value,push=true){if(!C.month(value))return;suggestions?.close();selected=value;render();if(push){const address=new URL(location.href);address.hash=hashFor();history.pushState(null,'',address.href);}window.scrollTo({top:view.offsetTop-16,behavior:'instant'});}
 function refreshCalendar(){lastCheck=0;return load(true);}
 function open(){const desired=route().get('kuukausi');if(C.month(desired))selected=desired;render();return load();}
 function pending(){if(pendingData&&!dialog.open&&!document.activeElement?.matches('#calendar-view input,#calendar-view select'))accept(pendingData);}
 $('calendar-prev').addEventListener('click',()=>setMonth(C.shift(selected,-1)));$('calendar-next').addEventListener('click',()=>setMonth(C.shift(selected,1)));$('calendar-today').addEventListener('click',()=>setMonth(C.today().slice(0,7)));$('calendar-month').addEventListener('change',e=>setMonth(e.target.value));
 $('calendar-search').addEventListener('input',render);$('calendar-type').addEventListener('change',render);$('calendar-retry').addEventListener('click',refreshCalendar);
 $('calendar-event-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});dialog.addEventListener('close',()=>{pending();const target=opener?.isConnected?opener:[...$('calendar-events').querySelectorAll('button')].find(button=>button.dataset.eventId===dialog.dataset.eventId)||$('calendar-heading');if(!view.hidden)target.focus({preventScroll:true});opener=null;});
 document.addEventListener('focusout',()=>setTimeout(pending,0));
 window.addEventListener('paini-language-change',render);window.addEventListener('online',()=>{if(!view.hidden)load(true);});window.addEventListener('focus',()=>{if(!view.hidden)load(true);});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!view.hidden)load(true);});
 setInterval(()=>{if(!document.hidden&&!view.hidden)load(true);},15*60*1000);
 window.PAINI_CALENDAR={open,refresh:refreshCalendar,close:()=>{if(dialog.open)dialog.close();suggestions?.close();},hashFor,capture:()=>({month:selected,query:$('calendar-search').value,category:$('calendar-type').value}),restore:state=>{if(!state)return;if(C.month(state.month))selected=state.month;if(typeof state.query==='string')$('calendar-search').value=state.query;if(typeof state.category==='string')$('calendar-type').value=state.category;render();}};
 suggestions=window.PAINI_SEARCH_ASSIST?.attach('calendar-search',null,()=>data?C.events(data,selected,{category:$('calendar-type').value}).map(e=>({label:e.title+(e.location?' · '+e.location:''),value:e.title,searchValue:C.searchable(e,selected),words:window.PAINI_UTILS.searchWords(C.searchable(e,selected))})):[]);
 $('nav-calendar').addEventListener('click',open);
 if(route().get('nakyma')==='calendar')$('nav-calendar').click();
})();
