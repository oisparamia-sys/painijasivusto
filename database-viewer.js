"use strict";
(async()=>{
 if(location.protocol==='file:'){document.getElementById('database-status').textContent='Avaa tietokanta minillä Avaa tietokanta.command -tiedostosta. Se käynnistää tietokantaikkunan.';return;}
 const $=id=>document.getElementById(id),hash=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))).map(n=>n.toString(16).padStart(2,'0')).join('');
 let bundle,status,extra={},page=0,local=false;
 // A stalled loopback request must not leave the inspector loading forever.
 // Only retry this read-only startup probe; publication integrity checks below
 // still apply when the validated static data is used as the fallback.
 async function localStatus(){
  for(let attempt=0;attempt<2;attempt++){
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
   try{const response=await fetch('api/database',{signal:controller.signal,cache:'no-store'});if(!response.ok)return null;return await response.json();}
   catch(error){if(attempt===1)return null;}
   finally{clearTimeout(timer);}
  }
 }
 const labels={registration_count:'Ilmoittautujia',checked_at:'Tarkistettu',state:'Tila',number:'Ottelunumero',created_at:'Luotu',kind:'Tietotyyppi',interval_seconds:'Tarkistusväli (s)',stale:'Vanhentunut',mat:'Matto',estimated_start:'Arvioitu aika',red_athlete_id:'Punaisen painijatunnus',blue_athlete_id:'Sinisen painijatunnus',result_state:'Tuloksen tila',start_date:'Alkaa',end_date:'Päättyy',location:'Paikka',verified_at:'Tarkistettu',status:'Tila',matches:'Otteluita',wins:'Voittoja',losses:'Tappioita',id:'Tunnus',name:'Nimi',title:'Kilpailu',details:'Paikka ja aika',points:'Pisteet',method:'Voittotapa',code:'Voittotapa',round:'Kierros',competitions:'Kilpailuja',placements:'Sijoituksia',source:'Lähde',sha256:'Tarkistussumma',fetchedAt:'Haettu',fetched_at:'Haettu',resultId:'Tulostunnus',athleteId:'Painijatunnus',athlete_id:'Painijatunnus',competition:'Kilpailu',competition_id:'Kilpailutunnus',place:'Sijoitus',club:'Seura',category:'Sarja',weight:'Paino',red:'Punaisen tulostunnus',blue:'Sinisen tulostunnus',winner:'Voittajan tulostunnus'};
 const row=(columns,values)=>Object.fromEntries(columns.map((c,i)=>[c,values[i]]));
 async function verified(entry){const res=await fetch(entry.file+'?v='+entry.sha256);if(!res.ok)throw Error();const text=await res.text();if(await hash(text)!==entry.sha256)throw Error('Aineistoversio muuttui');return text;}
 async function records(table){
  const d=bundle.data,b=bundle.bouts;
  if(table.startsWith('live_')){
   if(!extra.live){if(status.live?.file!=='database-live.json'||! /^[a-f0-9]{64}$/.test(status.live.sha256||''))throw Error('Kisat-taulujen vienti puuttuu');const value=JSON.parse(await verified(status.live));if(value.version!==1||value.revision!==status.revision||value.resultsRevision!==(status.resultsRevision||status.revision))throw Error('Tietokantaversiot eroavat');extra.live=value.tables;extra.aliases=new Map((value.tables.live_competitions?.rows||[]).filter(r=>/^alias:[a-f0-9]{24}$/.test(r[6]||'')).map(r=>[r[0],r[6].slice(6)]));}
   const value=extra.live[table];if(!value||!Array.isArray(value.columns)||!Array.isArray(value.rows))throw Error('Tuntematon Kisat-taulu');columnsByTable.set(table,value.columns);return value.rows.map(values=>row(value.columns,values));
  }
  if(table==='calendar_events'){if(!extra.calendar_events){if(!status.calendar)return [];if(status.calendar.file!=='calendar-data.json'||! /^[a-f0-9]{64}$/.test(status.calendar.sha256))throw Error('Kalenterin versio ei kelpaa');extra.calendar_events=JSON.parse(await verified(status.calendar)).events.map(e=>({id:e.id,title:e.title,start_date:e.start,end_date:e.end,location:e.location,category:e.category,status:e.status,source:e.sourceUrl,competition_id:(()=>{const ids=[...new Set((e.links||[]).map(l=>d.competitions.find(c=>c.source===l.href)?.source).filter(Boolean))];return ids.length===1?ids[0]:'';})(),verified_at:e.verifiedAt||''}));}return extra.calendar_events;}
  if(table==='competitions')return d.competitions.map(c=>({id:c.source,title:c.title,details:c.details,placements:c.rows.length}));
  if(table==='athletes')return d.athleteRegistry.athletes.map(p=>({id:p.id,name:p.name,status:p.status,mergedInto:p.mergedInto||''}));
  if(table==='placements')return d.competitions.flatMap(c=>c.rows.map(r=>{const {resultId,...values}=r;return {id:resultId,...values,competition:c.title,date:c.details};}));
  if(table==='athlete_stats'){const rows=new Map(d.athleteRegistry.athletes.map(p=>[p.id,{id:p.id,name:p.name,competitions:0,matches:0,wins:0,losses:0}]));for(const c of d.competitions)for(const id of new Set(c.rows.map(r=>r.athleteId))){if(rows.has(id))rows.get(id).competitions++;}for(const m of b.matches){const red=b.participants[m[5]][1],blue=b.participants[m[6]][1],winner=b.participants[m[7]][1];for(const id of new Set([red,blue])){const r=rows.get(id);if(!r)continue;r.matches++;if(red!==blue)r[id===winner?'wins':'losses']++;}}return [...rows.values()];}
  if(table==='participants')return b.participants.map(p=>row(['resultId','athleteId','competition','category','weight'],[p[0],p[1],b.competitions[p[2]].title,p[3],p[4]]));
  if(table==='matches')return b.matches.map(m=>row(['id','competition','category','weight','round','red','blue','winner','method','points','source'],[m[0],b.competitions[m[1]].title,m[2],m[3],m[4],b.participants[m[5]][0],b.participants[m[6]][0],b.participants[m[7]][0],m[8],m[9]===null?'Ei ilmoitettu':m[9].join('–'),new URL(m[10],b.competitions[m[1]].key).href]));
  if(!['issues','excluded','source_versions'].includes(table))throw Error('Tuntematon taulu');
  if(!extra[table]){const text=await verified(['issues','excluded'].includes(table)?status.issues:status.sourceIndex);extra[table]=['issues','excluded'].includes(table)?JSON.parse(text)[table]:text.trim().split('\n').filter(Boolean).map(line=>{const e=JSON.parse(line);return {id:e.id,source:e.source,sha256:e.sha256,fetchedAt:e.fetchedAt};});}return extra[table];
 }
 const columnsByTable=new Map();
 const cache=new Map(),collator=new Intl.Collator('fi',{numeric:true}),fold=value=>String(value??'').normalize('NFKC').toLocaleLowerCase('fi').replace(/ß/g,'ss');
 const sorts={calendar_events:[['start_date-asc','Alkamispäivä'],['title-asc','Nimi A–Ö'],['id-asc','Tunnus']],athlete_stats:[['competitions-desc','Eniten kilpailuja'],['wins-desc','Eniten otteluvoittoja'],['matches-desc','Eniten otteluita'],['losses-desc','Eniten tappioita'],['name-asc','Nimi A–Ö'],['id-asc','Tunnus']],athletes:[['name-asc','Nimi A–Ö'],['id-asc','Tunnus']],competitions:[['title-asc','Kilpailun nimi A–Ö'],['id-asc','Tunnus']],placements:[['place-asc','Paras sijoitus ensin'],['name-asc','Nimi A–Ö'],['id-asc','Tunnus']]};
 const scroll=$('database-table-scroll'),top=$('database-scroll-top');
 function scrollState(){const max=Math.max(0,scroll.scrollWidth-scroll.clientWidth);$('database-left').disabled=scroll.scrollLeft<=0;$('database-right').disabled=scroll.scrollLeft>=max-1;top.firstElementChild.style.width=scroll.scrollWidth+'px';}
 scroll.addEventListener('scroll',()=>{top.scrollLeft=scroll.scrollLeft;scrollState();},{passive:true});top.addEventListener('scroll',()=>{scroll.scrollLeft=top.scrollLeft;},{passive:true});
 $('database-left').addEventListener('click',()=>scroll.scrollBy({left:-scroll.clientWidth*.75,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));$('database-right').addEventListener('click',()=>scroll.scrollBy({left:scroll.clientWidth*.75,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
 new ResizeObserver(scrollState).observe(scroll);
 function sortOptions(selected){const options=sorts[$('database-table').value]||[['id-asc','Tunnus']];$('database-sort').replaceChildren(...options.map(([value,label])=>new Option(label,value)));if(options.some(([value])=>value===selected))$('database-sort').value=selected;}
 const retry=document.createElement('button');retry.type='button';retry.textContent='Yritä hakua uudelleen';retry.id='database-retry';retry.hidden=true;$('database-count').after(retry);retry.addEventListener('click',()=>render());
 function savePage(){const address=new URL(location.href);address.hash=new URLSearchParams({table:$('database-table').value,query:$('database-query').value,sort:$('database-sort').value,sivu:String(page+1)});history.replaceState(history.state,'',address.href);}
 let request=0,controller,timer;
 async function render(){
  const token=++request,table=$('database-table').value,query=fold($('database-query').value.trim()),sort=$('database-sort').value,requestedPage=page;
  controller?.abort();controller=new AbortController();scroll.setAttribute('aria-busy','true');$('database-prev').disabled=$('database-next').disabled=true;
  try{
   let rows,count,columns;
   if(local){
    const response=await fetch('api/database?'+new URLSearchParams({table,page:requestedPage,query,sort}),{signal:controller.signal});if(!response.ok)throw Error();const answer=await response.json();
    if(token!==request)return;rows=answer.rows.map(values=>row(answer.columns,values));count=answer.count;page=answer.page;columns=answer.columns;
   }else{
    if(!cache.has(table))cache.set(table,records(table).catch(error=>{cache.delete(table);throw error;}));
    const all=await cache.get(table);if(token!==request)return;if(all.length||!columnsByTable.has(table))columnsByTable.set(table,Object.keys(all[0]||{}));
    rows=all.filter(r=>!query||Object.values(r).some(v=>fold(v).includes(query)));
    const [requestedField,direction]=sort.split('-'),field=(columnsByTable.get(table)||[]).includes(requestedField)?requestedField:(columnsByTable.get(table)||[])[0],sign=direction==='desc'?-1:1;
    rows.sort((a,b)=>sign*(typeof a[field]==='number'&&typeof b[field]==='number'?a[field]-b[field]:collator.compare(String(a[field]??''),String(b[field]??'')))||collator.compare(String(a.id),String(b.id)));
    count=rows.length;page=Math.min(requestedPage,Math.max(0,Math.ceil(count/50)-1));columns=columnsByTable.get(table)||[];rows=rows.slice(page*50,page*50+50);
   }
   const captions=table==='live_matches'?{...labels,red:'Punainen',blue:'Sininen',winner:'Voittajan väri',result:'Tulosteksti'}:labels;
   retry.hidden=true;savePage();
   $('database-columns').replaceChildren();$('database-rows').replaceChildren();const header=document.createElement('tr');
   for(const col of columns){const th=document.createElement('th');th.scope='col';th.textContent=captions[col]||col;header.append(th);}$('database-columns').append(header);
   const fragment=document.createDocumentFragment();for(const record of rows){const tr=document.createElement('tr');for(const col of columns){const td=document.createElement('td'),value=String(record[col]??''),target=window.PAINI_DATABASE_LINKS.linkFor(col,value,{...record,_table:table,_competitionAlias:extra.aliases?.get(value)},location.href);td.textContent=value;if(target){const link=document.createElement('a');link.href=target.href;link.textContent=value;link.title=target.label;if(target.external){link.target='_blank';link.rel='noopener noreferrer';}td.replaceChildren(link);}td.dataset.label=captions[col]||col;td.style.overflowWrap='anywhere';tr.append(td);}fragment.append(tr);}$('database-rows').append(fragment);
   $('database-count').textContent=count.toLocaleString('fi-FI')+' merkintää'+(table==='athlete_stats'?' · Kilpailut: eri kilpailut, joista on sijoitus. Voitot: vahvistetut otteluvoitot.':'');$('database-page').textContent='Sivu '+(page+1)+' / '+Math.max(1,Math.ceil(count/50));$('database-prev').disabled=!page;$('database-next').disabled=(page+1)*50>=count;
   scroll.scrollTop=0;scrollState();
  }catch(error){if(token===request&&error.name!=='AbortError'){$('database-rows').replaceChildren();$('database-columns').replaceChildren();$('database-page').textContent='';$('database-count').textContent='Tietoryhmää ei voitu ladata. Yritä uudelleen tai päivitä sivu.';retry.hidden=false;}}
  finally{if(token===request)scroll.setAttribute('aria-busy','false');}
 }
 try{
  if(['127.0.0.1','localhost'].includes(location.hostname)){status=await localStatus();local=!!status;}
  if(!local){const io=window.PAINI_DATA_IO.create({base:new URL('.',location.href),fetch,hash});status=await (await fetch('database-public-index.json',{cache:'no-store'})).json();const manifest=await io.manifest();if(manifest.databaseRevision!==(status.resultsRevision||status.revision))throw Error('Tietokannan julkaisuversiot eroavat');bundle=await io.bundle(manifest,true);}
  $('database-status').textContent='Tietokannassa '+status.tables.competitions+' kilpailua, '+status.tables.placements+' sijoitusta ja '+status.tables.matches+' ottelua. Vain luku.';
  function route(){const params=new URLSearchParams(location.hash.slice(1)),table=params.get('table');if([...$('database-table').options].some(o=>o.value===table))$('database-table').value=table;$('database-query').value=params.get('query')||'';sortOptions(params.get('sort'));page=/^[1-9]\d{0,5}$/.test(params.get('sivu')||'')?Number(params.get('sivu'))-1:0;render();}
  window.addEventListener('hashchange',route);
  function changed(event){clearTimeout(timer);page=0;if(event.target.id==='database-table')sortOptions();history.replaceState(null,'',location.pathname+location.search+'#'+new URLSearchParams({table:$('database-table').value,query:$('database-query').value,sort:$('database-sort').value}));if(event.type==='input'){controller?.abort();request++;timer=setTimeout(render,150);}else render();}
  for(const id of ['database-query','database-table','database-sort'])$(id).addEventListener(id==='database-query'?'input':'change',changed);
  $('database-prev').addEventListener('click',()=>{page--;render();});$('database-next').addEventListener('click',()=>{page++;render();});route();

 }catch{$('database-status').textContent='Tietokantaa ei voitu ladata. Tarkista yhteys ja yritä uudelleen.';}
})();
