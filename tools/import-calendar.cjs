'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),C=require('../calendar-core.js'),Q=require('./review-core.cjs');
const sha=raw=>crypto.createHash('sha256').update(raw).digest('hex');
const fields=['title','start','end','location','category','description','tags','links','status'];
const sourceKey=value=>{const u=new URL(value);u.hash='';u.hostname='www.painiliitto.fi';u.pathname=u.pathname.replace(/\/+$/,'')+'/';return u.href;};
function evidence(input,old){
 if(input.version!==2)return; // v1 is the existing local compatibility format; GitHub requires v2.
 if(!Array.isArray(input.sources)||!input.sources.length||!Array.isArray(input.checks)||input.checks.length!==input.events.length)throw Error('Kalenterituonnin lähdevahvistus puuttuu');
 const sources=new Map();for(const source of input.sources){const url=new URL(source.url);if(url.protocol!=='https:'||url.port||!['painiliitto.fi','www.painiliitto.fi'].includes(url.hostname)||url.username||url.password||source.complete!==false||!C.month(source.observedMonth)||source.requestedMonth!==source.observedMonth||sources.has(source.url))throw Error('Lähde on epävarma tai näyttää väärää kuukautta');sources.set(source.url,source);}
 const checks=new Map();for(const check of input.checks){if(checks.has(check.eventId))throw Error('Sama tapahtumavahvistus toistuu');checks.set(check.eventId,check);}
 const previous=new Map(old.events.map(e=>[e.id,e]));
 for(const event of input.events){const check=checks.get(event.id),source=sources.get(check?.sourceUrl),time=Date.parse(check?.checkedAt),eventUrl=new URL(event.sourceUrl);if(eventUrl.protocol!=='https:'||eventUrl.port||!/^painiliitto-\d+-\d+r$/.test(event.id)||!check||check.confirmed!==true||!source||!Number.isFinite(time)||time>Date.parse(input.checkedAt)+300000||time<Date.parse(input.checkedAt)-86400000||!Array.isArray(check.verifiedFields)||![...fields,...(event.startTime!==undefined?['startTime','timeZone']:[]),...(event.endTime!==undefined?['endTime']:[])].every(f=>check.verifiedFields.includes(f))||!C.inMonth(event,source.observedMonth))throw Error('Tapahtuman tietoja ei ole vahvistettu ajantasaisesta lähteestä');
  if(event.status==='removed')throw Error('Puutteellisesta hausta ei voi poistaa tapahtumaa');
  if(event.status==='cancelled'&&!/peruttu|peruutettu|cancelled/i.test(check.statusEvidence||'')||event.status==='postponed'&&!/siirretty|postponed/i.test(check.statusEvidence||''))throw Error('Peruutus tai siirto tarvitsee lähteessä ilmaistun vahvistuksen');
  if(previous.has(event.id)&&previous.get(event.id).status!=='scheduled'&&event.status==='scheduled'&&!/järjestetään|vahvistettu|scheduled|resumed/i.test(check.statusEvidence||''))throw Error('Perutun tapahtuman palautus tarvitsee vahvistuksen');
 }
}
function prepare(currentRaw,input){
 const old=C.validate(JSON.parse(currentRaw));
 if(![1,2].includes(input?.version)||input.baseSha256!==sha(currentRaw)||!Array.isArray(input.events)||!input.events.length||input.events.length>10000||!Number.isFinite(Date.parse(input.checkedAt))||Date.parse(input.checkedAt)>Date.now()+300000||Date.parse(input.checkedAt)<Date.parse(old.updatedAt))throw Error('Kalenterituonnin lähtöversio, tarkistusaika tai tapahtumat eivät kelpaa');
 evidence(input,old);
 const verified=C.validate({...old,events:input.events}),events=new Map(old.events.map(e=>[e.id,e])),sources=new Map(old.events.map(e=>[sourceKey(e.sourceUrl),e.id]));
 for(const event of verified.events){if(sources.has(sourceKey(event.sourceUrl))&&sources.get(sourceKey(event.sourceUrl))!==event.id)throw Error('Sama tapahtumalähde sai toisen tunnisteen');sources.set(sourceKey(event.sourceUrl),event.id);const previous=events.get(event.id);if(previous&&sourceKey(previous.sourceUrl)!==sourceKey(event.sourceUrl))throw Error('Pysyvä tapahtumatunnus viittaa eri lähteeseen');events.set(event.id,input.version===2?{...event,verifiedAt:input.checks.find(c=>c.eventId===event.id).checkedAt}:event);}
 // A partial web extraction cannot claim complete coverage or remove missing events.
 const data=C.validate({...old,...(input.version===2?{coverage:{...old.coverage,complete:false,lastCompleteAt:old.coverage.lastCompleteAt||old.updatedAt}}:{}),events:[...events.values()].map(C.withTiming).sort((a,b)=>a.start.localeCompare(b.start)||a.id.localeCompare(b.id)),updatedAt:input.checkedAt});
 const raw=JSON.stringify(data,null,2)+'\n';
 const report={version:1,status:'success',method:'verified-calendar-import',partial:true,inputVersion:input.version,checks:input.checks||[],sources:input.sources||[],changes:input.events.filter(e=>events.has(e.id)&&JSON.stringify(old.events.find(p=>p.id===e.id))!==JSON.stringify(e)).map(e=>({id:e.id,before:old.events.find(p=>p.id===e.id)||null,after:events.get(e.id)})),checkedAt:input.checkedAt,sourceCount:input.events.length,retainedEvents:data.events.length,baseSha256:input.baseSha256};
 const manifest={version:1,file:'calendar-data.json',sha256:sha(raw),updatedAt:data.updatedAt,events:data.events.length,coverage:{start:data.coverage.start,end:data.coverage.end}};
 return new Map([['calendar-data.json',raw],['calendar-report.json',JSON.stringify(report,null,2)+'\n'],['calendar-manifest.json',JSON.stringify(manifest)+'\n']]);
}
function apply(root,file){return Q.withLock(root,()=>{const payload=fs.readFileSync(file);if(payload.length>10*1024*1024)throw Error('Kalenterituonti on liian suuri');const files=prepare(fs.readFileSync(path.join(root,'calendar-data.json'),'utf8'),JSON.parse(payload));Q.transaction(root,files);return {events:JSON.parse(files.get('calendar-data.json')).events.length};});}
module.exports={prepare,apply};if(require.main===module)console.log(JSON.stringify(apply(process.argv[2]||'.',process.argv[3]||'calendar-import.json')));
