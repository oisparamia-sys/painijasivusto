'use strict';
(function(root){
 const canonical=value=>String(value||'').replace(/index(?:FIN|ENG)?\.htm$/,'index.htm').replace(/\/$/,'');
 function validate(value){
  const url=value=>{try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password;}catch{return false;}},links=value=>Array.isArray(value)&&value.every(link=>typeof link.label==='string'&&url(link.href));
  if(value?.version!==1||! /^[a-f0-9]{64}$/.test(value.coreRevision||'')||! /^[a-f0-9]{64}$/.test(value.resultsRevision||'')||value.catalog?.version!==1||!Array.isArray(value.catalog.competitions)||!value.snapshots||typeof value.snapshots!=='object'||Array.isArray(value.snapshots))throw Error('Kisat-aineisto ei kelpaa');
  if(!value.catalog.weekend||!/^\d{4}-\d{2}-\d{2}$/.test(value.catalog.weekend.from)||!/^\d{4}-\d{2}-\d{2}$/.test(value.catalog.weekend.to))throw Error('Kilpailuluettelon ajankohta ei kelpaa');
  if(!Number.isFinite(Date.parse(value.generatedAt)))throw Error('Kisat-aineiston tarkistusaika ei kelpaa');
  const ids=new Set();for(const event of value.catalog.competitions){if(!/^[a-f0-9]{24}$/.test(event.id)||ids.has(event.id)||typeof event.title!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(event.date)||!url(event.sourceUrl)||!links(event.links||[]))throw Error('Kilpailuviittaus ei kelpaa');ids.add(event.id);}
  for(const [id,snapshot]of Object.entries(value.snapshots)){const event=value.catalog.competitions.find(e=>e.id===id);if(!event||snapshot.version!==1||snapshot.competition?.id!==id||['title','date','sourceUrl'].some(field=>snapshot.competition[field]!==event[field])||!links(snapshot.competition.links||[])||!Array.isArray(snapshot.matches)||!Array.isArray(snapshot.participants)||!Array.isArray(snapshot.clubs)||!links(snapshot.sourceLinks||[])||snapshot.matches.some(m=>m.sourceUrl&&!url(m.sourceUrl)))throw Error('Kilpailun aineistoviittaus ei täsmää');}
  return value;
 }
 function accepted(event,data,bouts){
  const item=data.competitions.find(c=>canonical(c.source)===event.resultSource);if(!item)throw Error('Kilpailua ei löydy tästä tulosversiosta');
  const athletes=new Map(data.athleteRegistry.athletes.map(p=>[p.id,p])),people=new Map(item.rows.map(row=>{let person=athletes.get(row.athleteId),seen=new Set();while(person?.mergedInto){if(seen.has(person.id))throw Error('Painijatunnuksen silmukka');seen.add(person.id);person=athletes.get(person.mergedInto);}return[row.resultId,{...row,id:row.resultId,athleteId:person?.id||row.athleteId,name:person?.name||row.name}];}));
  const matches=[];for(const m of bouts.matches.filter(m=>canonical(m.competition)===event.resultSource)){if(!people.has(m.red)||!people.has(m.blue)||![m.red,m.blue].includes(m.winner))continue;matches.push({...m,number:null,list:'',red:{...people.get(m.red),color:'red'},blue:{...people.get(m.blue),color:'blue'},winner:m.winner===m.red?'red':'blue',state:'finished',result:m.code,points:(m.points||[]).join(':'),method:bouts.methodLabels?.[m.code]||m.code,sourceUrl:m.source});}
  const checkedAt=bouts.competitions.find(c=>canonical(c.key)===event.resultSource)?.checkedAt||null;
  return {version:1,competition:event,participants:[...people.values()],participantsFromResults:true,placements:[...people.values()],matches,clubs:[...new Set(item.rows.map(r=>r.club))],sourceLinks:event.links||[],registrationCount:null,entriesCheckedAt:null,checkedAt,stale:false,issues:[]};
 }
 if(typeof module==='object'&&module.exports){module.exports={validate,accepted};return;}
 let feed=null,last=0,pending=null;
 async function load(signal){
  if(feed&&Date.now()-last<30000)return feed;if(pending)return pending;
  pending=(async()=>{const cacheKey=new URL('kisat-public.json',document.baseURI).href;let cache;try{cache=await caches.open('paini-kisat-data-v1');}catch{}const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);
   try{const response=await fetch(cacheKey,{cache:'no-store',signal:controller.signal});if(!response.ok)throw Error('Kisat-aineisto ei latautunut');const text=await response.text();if(text.length>16*1024*1024)throw Error('Kisat-aineisto on liian suuri');const value=validate(JSON.parse(text));if(root.PAINI_DATA_ACCESS?.current.databaseRevision!==value.resultsRevision)throw Error('Kilpailu- ja tulosaineiston versiot eroavat');feed=value;last=Date.now();try{await cache?.put(cacheKey,new Response(text,{headers:{'Content-Type':'application/json'}}));}catch{}return value;}
   catch(error){const saved=await cache?.match(cacheKey);if(saved){const value=validate(await saved.json());if(root.PAINI_DATA_ACCESS?.current.databaseRevision===value.resultsRevision){feed={...value,catalog:{...value.catalog,stale:true}};return feed;}}throw error;}finally{clearTimeout(timeout);}
  })();try{return await pending;}finally{pending=null;}
 }
 async function read(address,signal){const value=await load(signal);if(signal?.aborted)throw new DOMException('Aborted','AbortError');if(root.PAINI_DATA_ACCESS?.current.databaseRevision!==value.resultsRevision)throw Error('Kilpailuaineiston versio vaihtui');const delivery={mode:'published',publishedAt:value.generatedAt,scanScheduleSeconds:3600};const key=new URL(address,document.baseURI).searchParams.get('competition');if(!key)return {...value.catalog,delivery};const event=value.catalog.competitions.find(e=>e.id===key);if(!event)throw Error('Kilpailua ei löydy');if(value.snapshots[key])return {...value.snapshots[key],delivery,stale:!!value.snapshots[key].stale||!!value.catalog.stale};
  if(!root.PAINI_SHARED_DATA||!root.PAINI_DATA_ACCESS)throw Error('Tulosaineisto latautuu vielä');if(!root.PAINI_BOUTS?.snapshot()&&!await root.PAINI_LOAD_BOUTS?.())throw Error('Otteluaineisto ei latautunut');const bouts=root.PAINI_BOUTS.snapshot();if(signal?.aborted)throw new DOMException('Aborted','AbortError');if(root.PAINI_DATA_ACCESS.current.databaseRevision!==value.resultsRevision)throw Error('Kilpailuaineiston versio vaihtui');return {...accepted(event,root.PAINI_SHARED_DATA,bouts),delivery};
 }
 let apiWrites=Promise.resolve();
 function rememberApi(address,value){const saving=apiWrites.then(()=>saveApi(address,value));apiWrites=saving.catch(()=>{});return saving;}
 async function saveApi(address,value){try{const cache=await caches.open('paini-kisat-views-v1'),key=new URL(address,document.baseURI).href;await cache.put(key,new Response(JSON.stringify(value),{headers:{'X-Paini-Results-Version':root.PAINI_DATA_ACCESS?.current.databaseRevision||'','Content-Type':'application/json'}}));const base=new URL('.',document.baseURI),keys=(await cache.keys()).filter(request=>{const url=new URL(request.url);return url.origin===base.origin&&url.pathname.startsWith(base.pathname)&&url.searchParams.has('competition');});for(const old of keys.slice(0,Math.max(0,keys.length-19)))await cache.delete(old);}catch{}}
 async function cachedApi(address){try{const cache=await caches.open('paini-kisat-views-v1'),response=await cache.match(new URL(address,document.baseURI).href);if(response&&response.headers.get('X-Paini-Results-Version')===root.PAINI_DATA_ACCESS?.current.databaseRevision)return {...await response.json(),stale:true};}catch{}return null;}
 root.PAINI_KISAT_DATA={read,rememberApi,cachedApi};
})(typeof window==='undefined'?globalThis:window);
