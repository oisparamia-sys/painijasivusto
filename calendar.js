"use strict";
(() => {
 const C=window.PAINI_CALENDAR_CORE,$=id=>document.getElementById(id),view=$('calendar-view');if(!view)return;
 const base=new URL('.',document.currentScript.src),status=$('calendar-status'),dialog=$('calendar-event-dialog');
 let data=null,activeRevision=null,loading=null,lastCheck=0,opener=null,pendingData=null,loaded=false;
 const route=()=>new URLSearchParams(location.hash.slice(1));
 let selected=C.month(route().get('kuukausi'))?route().get('kuukausi'):C.today().slice(0,7);
 let suggestions;
 const hashFor=(includeEvent=true)=>{const params=new URLSearchParams({nakyma:'calendar',kuukausi:selected});if(includeEvent&&route().get('kalenteritapahtuma'))params.set('kalenteritapahtuma',route().get('kalenteritapahtuma'));if($('calendar-search').value)params.set('tapahtumahaku',$('calendar-search').value);const type=$('calendar-type').value||(!loaded?routedType:'');if(type)params.set('tapahtumalaji',type);return params.toString();};
 const readFilters=()=>{const params=route();$('calendar-search').value=params.get('tapahtumahaku')||'';return params.get('tapahtumalaji')||'';};
 let routedType=route().get('tapahtumalaji')||'';$('calendar-search').value=route().get('tapahtumahaku')||'';
 function saveFilters(){if(view.hidden)return;const address=new URL(location.href);address.hash=hashFor();history.replaceState(history.state,'',address.href);}
 const language=()=>window.PAINI_I18N?.language||$('language')?.value||'fi';
 const locale=()=>({fi:'fi-FI',en:'en-GB',sv:'sv-SE'}[language()]||'fi-FI');
 const text=(fi,en,sv)=>({fi,en,sv}[language()]||fi);
 const kindLabel=key=>C.label(key,language());
 const day=value=>new Date(value+'T12:00:00Z');
 const monthLabel=value=>new Intl.DateTimeFormat(locale(),{month:'long',year:'numeric',timeZone:'UTC'}).format(day(value+'-15'));
 const node=(tag,value,cls)=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n;};
 const formatRange=e=>e.start===e.end?new Intl.DateTimeFormat(locale(),{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'}).format(day(e.start)):new Intl.DateTimeFormat(locale(),{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'}).formatRange(day(e.start),day(e.end));
 function setStatus(value,error=false){status.hidden=!value;status.textContent=value;status.dataset.kind=error?'error':'';$('calendar-retry').hidden=!error;}
 function filterState(){
  const query=$('calendar-search').value.trim(),category=$('calendar-type').value,count=Number(!!query)+Number(!!category);
  $('calendar-filter-caption').textContent=text('Rajaa tapahtumia','Filter events','Filtrera evenemang');
  const badge=$('calendar-filter-count');badge.hidden=!count;badge.textContent=count?' · '+count+' '+text(count===1?'rajaus':'rajausta',count===1?'filter':'filters','filter'):'';
  $('calendar-active-filters').hidden=!count;const tags=$('calendar-filter-tags');tags.replaceChildren();
  for(const value of [query?(text('Haku: ','Search: ','Sökning: ')+query):'',category?kindLabel(category):''])if(value){const tag=node('span',value,'calendar-filter-tag');tag.translate='no';tags.append(tag);}
  $('calendar-clear-filters').textContent=text('Tyhjennä rajaukset','Clear filters','Rensa filter');
 }
 function freshness(){
  const target=$('calendar-freshness'),stamp=data?.updatedAt,time=Date.parse(stamp),complete=data?.coverage?.complete===true;
  if(!Number.isFinite(time)){target.dataset.stale='true';target.textContent=text('Tarkistusajankohtaa ei ole vahvistettu.','The source check time is not confirmed.','Tidpunkten för källkontrollen är inte bekräftad.');return;}
  const value=new Intl.DateTimeFormat(locale(),{day:'numeric',month:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Helsinki'}).format(new Date(time));
  const stale=Date.now()-time>48*60*60*1000;target.dataset.stale=String(stale||!complete);
  const message=(complete?text('Tiedot tarkistettu ','Data checked ','Uppgifterna kontrollerades '):text('Osittainen aineisto tallennettu ','Partial data saved ','Ofullständiga uppgifter sparades '))+value+'.'+(stale?' '+text('Lähdetarkistuksesta on yli kaksi vuorokautta. Tarkista muutokset alkuperäisestä kalenterista.','The last source check was over two days ago. Check the original calendar for changes.','Den senaste källkontrollen gjordes för mer än två dygn sedan. Kontrollera ändringar i originalkalendern.'):'');
  if(target.textContent!==message)target.textContent=message;
 }
 function homeNext(){
  const title=$('calendar-home-next-title'),details=$('calendar-home-next-details');if(!title||!details)return;
  const next=data&&C.upcoming(data)[0];title.translate=next?'no':'yes';details.translate=next?'no':'yes';
  title.textContent=next?next.title:text('Ei vahvistettuja tulevia tapahtumia','No confirmed upcoming events','Inga bekräftade kommande evenemang');
  details.textContent=next?formatRange(next)+(next.location?' · '+next.location:''):text('Avaa kalenteri ja tarkista tapahtumat alkuperäisestä lähteestä.','Open the calendar and check events with the original source.','Öppna kalendern och kontrollera evenemangen i originalkällan.');
 }
 function jumpUpcoming(){
  if(!data)return;const query=$('calendar-search').value,category=$('calendar-type').value;
  let next,month;const current=C.today().slice(0,7);
  for(const event of C.upcoming(data)){
   const first=event.start.slice(0,7)<current?current:event.start.slice(0,7),last=event.end.slice(0,7);
   for(let candidate=first;candidate<=last&&C.month(candidate);candidate=C.shift(candidate,1))if(C.events({...data,events:[event]},candidate,{query,category,matches:window.PAINI_UTILS?.matchesCompetitionQuery}).length){next=event;month=candidate;break;}
   if(next)break;
  }
  if(!next){setStatus(text('Rajauksilla ei löydy tulevia tapahtumia.','No upcoming events match these filters.','Inga kommande evenemang matchar filtren.'));return;}
  setMonth(month);
  requestAnimationFrame(()=>{const target=[...$('calendar-events').querySelectorAll('button')].find(button=>button.dataset.eventId===next.id);target?.scrollIntoView({block:'center',behavior:'instant'});target?.focus({preventScroll:true});});
 }
 let showPast=false;
 function visibleEvents(events,today){
  return showPast||selected!==today.slice(0,7)?events:events.filter(event=>event.end>=today);
 }
 function selectMonth(month){
  if(C.month(month)&&month!==selected){selected=month;showPast=false;suggestions?.close();}
 }
 function render(){
  const focusedEvent=document.activeElement?.closest('#calendar-events [data-event-id]')?.dataset.eventId;
  $('calendar-month-title').textContent=monthLabel(selected);$('calendar-today').textContent=text('Tämä kuukausi','This month','Denna månad');$('calendar-upcoming').textContent=text('Tänään ja seuraavaksi','Today and next','Idag och framåt');
  filterState();if(!data)return;freshness();homeNext();
  $('calendar-type').translate='no';for(const option of $('calendar-type').options)option.textContent=option.value?kindLabel(option.value):text('Kaikki tapahtumat','All events','Alla evenemang');
  const list=$('calendar-events'),query=$('calendar-search').value,category=$('calendar-type').value;
  const all=C.events(data,selected,{query,category,matches:window.PAINI_UTILS?.matchesCompetitionQuery});list.replaceChildren();
  const today=C.today(),current=selected===today.slice(0,7);
  const past=$('calendar-past');
  past.hidden=!current||!all.some(event=>event.end<today);
  past.textContent=showPast?text('Piilota menneet','Hide past events','Dölj tidigare evenemang'):text('Näytä menneet','Show past events','Visa tidigare evenemang');
  const rows=visibleEvents(all,today);
  const available=C.months(data);$('calendar-prev').disabled=selected<=available[0];$('calendar-next').disabled=selected>=available.at(-1);
  const picker=$('calendar-month');if([...picker.options].map(o=>o.value).join('|')!==available.join('|')){picker.replaceChildren(...available.map(m=>new Option(monthLabel(m),m)));if(!available.includes(selected))picker.add(new Option(monthLabel(selected),selected));}else for(const option of picker.options)option.textContent=monthLabel(option.value);picker.value=selected;
  $('calendar-count').textContent=rows.length+' '+text(rows.length===1?'tapahtuma':'tapahtumaa',rows.length===1?'event':'events','evenemang');
  $('calendar-empty').hidden=!!rows.length;$('calendar-empty').textContent=all.length&&!rows.length?text('Ei enää tapahtumia tässä kuussa valituilla rajauksilla.','No more matching events this month.','Inga fler matchande evenemang denna månad.'):query||category?text('Ei osumia tässä kuukaudessa. Kokeile toista kuukautta tai poista rajaus.','No matches in this month. Try another month or clear the filters.','Inga träffar denna månad. Prova en annan månad eller rensa filtren.'):C.covered(data,selected)?text('Tälle kuukaudelle ei ole ilmoitettu tapahtumia Painiliiton kalenterissa.','No events are listed for this month in the federation calendar.','Inga evenemang är anmälda för denna månad i förbundets kalender.'):text('Tältä kuukaudelta ei ole vielä vahvistettua kalenteriaineistoa.','Calendar data has not been confirmed for this month.','Kalenderuppgifterna för denna månad har ännu inte bekräftats.');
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
  const requested=route().get('kalenteritapahtuma');if(requested&&!view.hidden&&!dialog.open&&route().get('kuukausi')===selected&&data.events.some(e=>e.id===requested&&e.start.slice(0,7)<=selected&&e.end.slice(0,7)>=selected))showEvent(requested);
  if(focusedEvent&&!view.hidden&&!dialog.open)[...list.querySelectorAll('[data-event-id]')].find(button=>button.dataset.eventId===focusedEvent)?.focus({preventScroll:true});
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
  const previous=$('calendar-type').value;const types=new Set(data.events.map(e=>e.category));$('calendar-type').replaceChildren(new Option(text('Kaikki tapahtumat','All events','Alla evenemang'),''),...Object.keys(C.groups).filter(key=>data.events.some(e=>C.belongs(e,key))).map(key=>new Option(kindLabel(key),key)),...Object.keys(C.categories).filter(key=>types.has(key)).map(key=>new Option(kindLabel(key),key)));$('calendar-type').value=routedType||previous;routedType='';if(!$('calendar-type').value)$('calendar-type').value='';
  render();
 }
 async function readNetwork(file,cache,timeout){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);try{const response=await fetch(new URL(file,base),{cache,signal:controller.signal});if(!response.ok)throw Error('network');return await response.text();}finally{clearTimeout(timer);}}
 async function load(force=false){
  if(loading)return loading;if(loaded&&!force)return;if(force&&Date.now()-lastCheck<15000)return;
  lastCheck=Date.now();if(!loaded)setStatus(text('Ladataan kisakalenteria…','Loading calendar…','Laddar kalendern…'));
  loading=(async()=>{try{
   const manifest=JSON.parse(await readNetwork('calendar-manifest.json','no-store',20000));if(manifest.version!==1||manifest.file!=='calendar-data.json'||!/^[a-f0-9]{64}$/.test(manifest.sha256||''))throw Error('manifest');if(manifest.sha256===activeRevision){freshness();homeNext();setStatus('');return;}
   const raw=await readNetwork(manifest.file+'?v='+manifest.sha256,'no-cache',30000);if(await digest(raw)!==manifest.sha256)throw Error('hash');const parsed=C.validate(JSON.parse(raw));accept({data:parsed,revision:manifest.sha256});await remember(manifest,raw);setStatus('');
  }catch{
   if(!loaded){
    const snapshots=[];try{const manifest=JSON.parse(await cacheGet('calendar-manifest'));snapshots.push({manifest,raw:await cacheGet('calendar-data-'+manifest?.sha256)});}catch{}
    try{snapshots.push(JSON.parse(localStorage.getItem('paini-calendar-v1')));}catch{}
    for(const snapshot of snapshots){try{const {manifest,raw}=snapshot;if(!/^[a-f0-9]{64}$/.test(manifest?.sha256||'')||!raw||await digest(raw)!==manifest.sha256)continue;accept({data:C.validate(JSON.parse(raw)),revision:manifest.sha256});break;}catch{}}
   }
   if(!loaded){$('calendar-home-next-title').textContent=text('Kisakalenteri','Event calendar','Tävlingskalender');$('calendar-home-next-details').textContent=text('Seuraavan tapahtuman tietoja ei voitu ladata. Avaa kalenteri ja yritä uudelleen.','The next event could not be loaded. Open the calendar and try again.','Nästa evenemang kunde inte laddas. Öppna kalendern och försök igen.');}
   setStatus(loaded?text('Uusia tietoja ei voitu hakea. Aiemmin ladattu kalenteri on käytössä.','Could not check for updates. Previously loaded events are available.','Uppdateringen misslyckades. Den tidigare kalendern är tillgänglig.'):text('Kisakalenteria ei voitu ladata. Tarkista yhteys ja yritä uudelleen.','Calendar could not be loaded. Check your connection and try again.','Kalendern kunde inte laddas. Kontrollera anslutningen och försök igen.'),true);
  }})().finally(()=>{loading=null;});return loading;
 }
 function setMonth(value,push=true){if(!C.month(value))return;if(dialog.open)dialog.close();suggestions?.close();selected=value;showPast=false;render();if(push){const address=new URL(location.href);address.hash=hashFor(false);history.pushState(null,'',address.href);}window.scrollTo({top:view.offsetTop-16,behavior:'instant'});}
 function refreshCalendar(){lastCheck=0;return load(true);}
 function open(){const desired=route().get('kuukausi');selectMonth(desired);if(route().get('nakyma')==='calendar'){routedType=readFilters();if(loaded){$('calendar-type').value=routedType;routedType='';}}render();return load();}
 function pending(){if(pendingData&&!dialog.open&&!document.activeElement?.matches('#calendar-view input,#calendar-view select'))accept(pendingData);}
 $('calendar-past').addEventListener('click',()=>{showPast=!showPast;render();});
 $('calendar-prev').addEventListener('click',()=>setMonth(C.shift(selected,-1)));$('calendar-next').addEventListener('click',()=>setMonth(C.shift(selected,1)));$('calendar-today').addEventListener('click',()=>setMonth(C.today().slice(0,7)));$('calendar-month').addEventListener('change',e=>setMonth(e.target.value));
 $('calendar-upcoming').addEventListener('click',jumpUpcoming);$('calendar-clear-filters').addEventListener('click',()=>{$('calendar-search').value='';$('calendar-type').value='';suggestions?.close();render();saveFilters();const toggle=$('calendar-filter-panel').querySelector('summary');(getComputedStyle(toggle).display==='none'?$('calendar-search'):toggle).focus({preventScroll:true});});
 const filterChanged=()=>{render();saveFilters();};$('calendar-search').addEventListener('input',filterChanged);$('calendar-type').addEventListener('change',filterChanged);$('calendar-retry').addEventListener('click',refreshCalendar);
 $('calendar-event-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});dialog.addEventListener('close',()=>{if(dialog.open)return;const address=new URL(location.href),params=new URLSearchParams(address.hash.slice(1));if(params.get('kalenteritapahtuma')===dialog.dataset.eventId){params.delete('kalenteritapahtuma');address.hash=params;history.replaceState(history.state,'',address.href);}pending();const target=opener?.isConnected?opener:[...$('calendar-events').querySelectorAll('button')].find(button=>button.dataset.eventId===dialog.dataset.eventId)||$('calendar-heading');if(!view.hidden)target.focus({preventScroll:true});opener=null;});
 document.addEventListener('focusout',()=>setTimeout(pending,0));
 const historyChanged=()=>{if(dialog.open)dialog.close();suggestions?.close();const desired=route().get('kuukausi');selectMonth(desired);if(route().get('nakyma')==='calendar'){routedType=readFilters();if(loaded){$('calendar-type').value=routedType;routedType='';}}render();};window.addEventListener('popstate',historyChanged);window.addEventListener('hashchange',historyChanged);
 let homeDay=C.today();
 function refreshDay(){
  const day=C.today();
  if(day===homeDay)return false;
  homeDay=day;showPast=false;suggestions?.close();
  if(data)render();
  return true;
 }
 function checkVisible(force=false){
  if(document.hidden)return;
  refreshDay();
  if(view.hidden&&$('home-view')?.hidden)return;
  if(data){homeNext();freshness();}
  if(force===true)lastCheck=0;
  return load(true);
 }
 window.addEventListener('paini-language-change',render);window.addEventListener('online',()=>checkVisible(true));window.addEventListener('focus',()=>checkVisible());document.addEventListener('visibilitychange',()=>checkVisible());
 setInterval(checkVisible,15*60*1000);
 setInterval(()=>{if(refreshDay())checkVisible();},60000);
 window.PAINI_CALENDAR={event:id=>data?.events.find(e=>e.id===id),open,check:checkVisible,refresh:refreshCalendar,close:()=>{showPast=false;if(dialog.open)dialog.close();suggestions?.close();},hashFor,capture:()=>({month:selected,query:$('calendar-search').value,category:$('calendar-type').value}),restore:state=>{if(!state)return;selectMonth(state.month);if(typeof state.query==='string')$('calendar-search').value=state.query;if(typeof state.category==='string')$('calendar-type').value=state.category;render();}};
 suggestions=window.PAINI_SEARCH_ASSIST?.attach('calendar-search',null,()=>data?visibleEvents(C.events(data,selected,{category:$('calendar-type').value}),C.today()).map(e=>({label:e.title+(e.location?' · '+e.location:''),value:e.title,searchValue:C.searchable(e,selected),words:window.PAINI_UTILS.searchWords(C.searchable(e,selected))})):[]);
 $('nav-calendar').addEventListener('click',open);
 if(route().get('nakyma')==='calendar')$('nav-calendar').click();else load();
})();
