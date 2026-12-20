'use strict';
const {renderMarkdown}=require('../haun-tila.js');
const Q=require('./review-core.cjs');
const {styles,countryClub,entryName}=require('./competition-comparison.cjs');
const fs=require('fs'),vm=require('vm');const {parseLigaDB}=require('./ligadb-parser.cjs');
// Officially separate Symppis and district championships, checked against both
// source result lists. These exceptions do not permit arbitrary same-day imports.
const separateEvents=[
 ['VT/2022/FI/221217_Jaervenpaeae','Symppispainit','VT/2022/FI/221217_Jaervenpaeae1','Avoimet piirinmestaruuskilpailut','Järvenpää, 17.12.2022'],
 ['VT/2023/FI/230401_Jaervenpaeae1','Symppispainit (JäVo)','VT/2023/FI/230401_Jaervenpaeae','Avoimet Piirinmestaruuskilpailut','Järvenpää, 1.4.2023'],
 ['VT/2023/FI/231209_Lohja','Symppis painit','VT/2023/FI/231209_Lohja1','Avoin Piirinmestaruuskilpailu','Lohja, 9.12.2023']
];
const sourceUrl=path=>'https://turniereklassisch.ringerdb.de/'+path+'/indexFIN.htm';
function verifiedSeparate(a,b,R,sig){
 if(sig(a)===sig(b))return false;
 return separateEvents.some(([ap,at,bp,bt,details])=>{
  const matches=(c,path,title)=>c.source===sourceUrl(path)&&R.norm(c.title)===R.norm(title)&&R.norm(c.details)===R.norm(details);
  return matches(a,ap,at)&&matches(b,bp,bt)||matches(b,ap,at)&&matches(a,bp,bt);
 });
}
function update(base,R,payload,queue=Q.readQueue()){
 R.validate(base);const existing=new Map(base.competitions.map(c=>[R.compKey(c),c])),incoming=[],seen=new Set(),errors=[...payload.errors],log=[],changes=[],partial=[];let unchanged=0;
 const sig=c=>JSON.stringify(c.rows.map(r=>JSON.stringify([entryName(r.name),countryClub(r.club),r.category,r.weight,r.place])).sort());
 for(const response of payload.items){try{
  const item=parseLigaDB(response.text);
  if(response.warnings?.length){
   item.importNotes=response.warnings;

  }if(item.skipped)throw Error('Ohitettuja rivejä');
  item.categoryStyles={};item.styleSources={};
  for(const category of new Set(item.rows.map(r=>r.category))){const pages=response.pages.filter(p=>R.norm(p.category)===R.norm(category));if(pages.length!==1)throw Error('Sarjavastaavuus puuttuu: '+category);const p=pages[0];if(!(['greco','freestyle','women'].includes(p.style)||p.style==='unknown'&&p.verification==='official-txt')||item.rows.filter(r=>r.category===category).length!==p.count)throw Error('Sarjan määrä/painimuoto ei täsmää');item.categoryStyles[category]=p.style;item.styleSources[category]=p.url;}
  if(item.rows.length!==response.pages.reduce((n,p)=>n+p.count,0))throw Error('Kokonaistulosmäärä ei täsmää');
  const key=R.compKey(item),old=existing.get(key)||base.competitions.find(c=>c.source===response.source);if(seen.has(key))throw Error('Toistuva kilpailu samassa haussa');seen.add(key);
  if(old&&R.compKey(old)===key&&sig(old)===sig(item)&&Q.hash(styles(old))===Q.hash(styles(item))&&Q.hash(old.styleSources||{})===Q.hash(item.styleSources||{})&&Q.hash(old.importNotes||[])===Q.hash(item.importNotes||[])&&Q.hash(old.textSource||'')===Q.hash(response.textSource||'')){if(item.importNotes?.length)partial.push({title:item.title,details:item.details,source:response.source,rows:item.rows.length,notes:item.importNotes,status:"unchanged"});Q.withdraw(queue,'competition',old.source||response.source);unchanged++;continue;}
  Object.assign(item,{source:response.source,textSource:response.textSource,fileInfo:'LigaDB · ajastettu haku · '+new Date().toISOString().slice(0,10)});
  if(old){Q.propose(queue,'competition',old.source||response.source,old,item,'Kilpailun sijoitukset tai tiedot muuttuivat. Vanhat tulokset säilytettiin.');continue;}
  if(!old&&[...base.competitions,...incoming].some(c=>c.source===response.source||R.norm(c.details)===R.norm(item.details)&&!verifiedSeparate(c,{...item,source:response.source},R,sig)))throw Error('Mahdollinen kaksoiskilpailu; tarkista käsin');
  Object.assign(item,{source:response.source,textSource:response.textSource,fileInfo:'LigaDB · ajastettu haku · '+new Date().toISOString().slice(0,10)});
  if(item.importNotes?.length)partial.push({title:item.title,details:item.details,source:response.source,rows:item.rows.length,notes:item.importNotes,status:old?"updated":"added"});
  changes.push({partial:!!item.importNotes?.length,source:response.source,kind:old?"updated":"added",title:item.title,details:item.details,rows:item.rows.length});incoming.push(item);log.push(item.title+' · '+item.details+' · '+item.rows.length+' tulosta');
 }catch(e){errors.push({source:response.source,error:e.message});}}
 return {data:incoming.length?R.importCompetitions(base,incoming,{autoMergeNames:true}):base,changed:incoming.length>0,log,errors,changes,unchanged,partial,queue};
}
module.exports={update};
if(require.main===module)Q.withLock('.',()=>{const ctx={window:{}};vm.runInNewContext(fs.readFileSync('athlete-registry.js','utf8'),ctx);vm.runInNewContext(fs.readFileSync('data.js','utf8'),ctx);const R=ctx.window.PainiRegistry;const result=update(ctx.window.PAINI_SHARED_DATA,R,JSON.parse(fs.readFileSync('collected.json','utf8')));
 Q.saveQueue(result.queue);
 const now=new Date().toISOString();
 if(result.changed) { result.data.updatedAt=now;fs.writeFileSync('data.js',R.exportSource(result.data)); }
 const state={version:1,checkedAt:now,updatedAt:result.data.updatedAt||result.data.exportedAt||null,competitions:result.data.competitions.length,results:R.rows(result.data).length,added:result.changes.filter(c=>c.kind==='added').length,changed:result.changes.filter(c=>c.kind==='updated').length,unchanged:result.unchanged,pending:result.queue.proposals.filter(p=>p.status==='pending').length,changes:result.changes,partial:result.partial,errors:result.errors};
 fs.writeFileSync('haun-tila.json',JSON.stringify(state,null,2)+'\n');
 const report=renderMarkdown(state);fs.writeFileSync('hakuraportti.md',report);if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,report);
 console.log('Päivitettyjä:',result.log.length,'tarkistettavia:',result.errors.length);});
