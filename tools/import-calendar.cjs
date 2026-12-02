'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),C=require('../calendar-core.js'),Q=require('./review-core.cjs');
const sha=raw=>crypto.createHash('sha256').update(raw).digest('hex');
function prepare(currentRaw,input){
 const old=C.validate(JSON.parse(currentRaw));
 if(input?.version!==1||input.baseSha256!==sha(currentRaw)||!Array.isArray(input.events)||!input.events.length||input.events.length>10000||!Number.isFinite(Date.parse(input.checkedAt))||Date.parse(input.checkedAt)>Date.now()+300000||Date.parse(input.checkedAt)<Date.parse(old.updatedAt))throw Error('Kalenterituonnin lähtöversio, tarkistusaika tai tapahtumat eivät kelpaa');
 const verified=C.validate({...old,events:input.events}),events=new Map(old.events.map(e=>[e.id,e])),sources=new Map(old.events.map(e=>[e.sourceUrl,e.id]));
 for(const event of verified.events){if(sources.has(event.sourceUrl)&&sources.get(event.sourceUrl)!==event.id)throw Error('Sama tapahtumalähde sai toisen tunnisteen');sources.set(event.sourceUrl,event.id);const previous=events.get(event.id);if(previous&&previous.sourceUrl!==event.sourceUrl)throw Error('Pysyvä tapahtumatunnus viittaa eri lähteeseen');events.set(event.id,event);}
 // A partial web extraction cannot claim complete coverage or remove missing events.
 const data=C.validate({...old,events:[...events.values()].sort((a,b)=>a.start.localeCompare(b.start)||a.id.localeCompare(b.id)),updatedAt:input.checkedAt});
 const raw=JSON.stringify(data,null,2)+'\n';
 const report={version:1,status:'success',method:'verified-calendar-import',checkedAt:input.checkedAt,sourceCount:input.events.length,retainedEvents:data.events.length,baseSha256:input.baseSha256};
 const manifest={version:1,file:'calendar-data.json',sha256:sha(raw),updatedAt:data.updatedAt,events:data.events.length,coverage:{start:data.coverage.start,end:data.coverage.end}};
 return new Map([['calendar-data.json',raw],['calendar-report.json',JSON.stringify(report,null,2)+'\n'],['calendar-manifest.json',JSON.stringify(manifest)+'\n']]);
}
function apply(root,file){return Q.withLock(root,()=>{const payload=fs.readFileSync(file);if(payload.length>10*1024*1024)throw Error('Kalenterituonti on liian suuri');const files=prepare(fs.readFileSync(path.join(root,'calendar-data.json'),'utf8'),JSON.parse(payload));Q.transaction(root,files);return {events:JSON.parse(files.get('calendar-data.json')).events.length};});}
module.exports={prepare,apply};if(require.main===module)console.log(JSON.stringify(apply(process.argv[2]||'.',process.argv[3]||'calendar-import.json')));
