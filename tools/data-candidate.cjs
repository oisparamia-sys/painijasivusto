'use strict';
// No code from a downloaded candidate is ever executed by the write-enabled job.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const P=require('./result-parts.cjs');
const results=new Set(['database-live.json','toimintakunto.json','tulosmuutokset.json','kisat-public.json','data.js','ottelut-data.js','tietokanta.sqlite.gz','tietokanta-tila.json','database-public-index.json','database-issues.json','etusivu-aineisto.json','haun-tila.json','hakuraportti.md','ottelut-raportti.json','ottelut-raportti.md','ottelut-public.json','ottelut-manifest.json','kattavuus.json','kattavuushistoria.json','aineisto-manifest.json','muutosjono.json','hyvaksyntapaatokset.json','tietovarasto/index.json','tietovarasto/lahdehistoria.jsonl']);
const calendar=new Set(['database-live.json','kisat-public.json','calendar-data.json','calendar-report.json','calendar-manifest.json','tietokanta.sqlite.gz','tietokanta-tila.json','database-public-index.json']);
const git=(root,args)=>execFileSync('git',args,{cwd:root,maxBuffer:32*1024*1024}).toString().trim();
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
function allowed(file,kind){return typeof file==='string'&&!file.includes('..')&&!file.includes('\\')&&!file.startsWith('/')&&(kind==='calendar'?calendar.has(file):kind==='results'&&(results.has(file)||/^tulokset\/(?:index|previous-index|(?:competitions|athletes)-[a-f0-9]{64})\.json$/.test(file)||/^tietovarasto\/(?:lahteet|versiot)\/[a-f0-9]{64}\.gz$/.test(file)));}
function safeFile(root,file){const p=path.resolve(root,file);if(!p.startsWith(path.resolve(root)+path.sep)||fs.lstatSync(p).isSymbolicLink()||!fs.lstatSync(p).isFile()||!fs.realpathSync(p).startsWith(fs.realpathSync(root)+path.sep))throw Error('Aineistoehdotuksen tiedostoviite ei kelpaa');return p;}
function validateContent(file,bytes){
 if(file==='kisat-public.json'){if(bytes.length>16*1024*1024)throw Error('Kisat-aineisto ylittää kokorajan');require('../kisat-data.js').validate(JSON.parse(bytes));return;}
 if(file==='data.js'){require('../data-access.js').parseResults(bytes.toString('utf8'));}
 else if(file==='ottelut-data.js'){const m=bytes.toString('utf8').match(/^\s*(?:["']use strict["'];\s*)?window\.PAINI_BOUTS_DATA\s*=\s*([\s\S]*?)\s*;?\s*$/);if(!m)throw Error('Otteluaineisto ei ole pelkkä JSON-asiakirja');JSON.parse(m[1]);}
 else if(file.endsWith('.json'))JSON.parse(bytes.toString('utf8'));
 else if(file.endsWith('.jsonl'))for(const line of bytes.toString('utf8').split('\n').filter(Boolean))JSON.parse(line);
}
function baseline(root){
 const entries=new Map(git(root,['ls-tree','-r','-z','HEAD']).split('\0').filter(Boolean).map(line=>{const [meta,file]=line.split('\t'),[mode,type,sha]=meta.split(' ');return[file,{mode,type,sha}];})),cache=new Map();
 return file=>{const entry=entries.get(file);if(!entry)return null;if(entry.mode!=='100644'||entry.type!=='blob')throw Error('Pääversion aineistoviite ei kelpaa: '+file);if(!cache.has(file))cache.set(file,execFileSync('git',['cat-file','blob',entry.sha],{cwd:root,maxBuffer:128*1024*1024}));return cache.get(file);};
}
function checkRotation(entries,readBase){
 if(!entries.some(entry=>entry.file.startsWith('tulokset/')))return;
 const changed=new Map(entries.map(entry=>[entry.file,entry]));
 const read=file=>changed.has(file)?(changed.get(file).remove?null:changed.get(file).content):readBase(file);
 const keep=P.retained({current:read('tulokset/index.json'),previous:read('tulokset/previous-index.json'),baseCurrent:readBase('tulokset/index.json'),basePrevious:readBase('tulokset/previous-index.json')});
 for(const file of keep.keys())P.checkPart(file,read(file));
 for(const entry of entries)if(entry.remove){P.removable(entry.file,keep);P.checkPart(entry.file,readBase(entry.file));}else if(P.partPattern.test(entry.file))P.checkPart(entry.file,entry.content);
}
function prepare(root='.',destination='candidate',kind='results'){
 if(!['results','calendar'].includes(kind))throw Error('Tuntematon päivityslaji');
 const base=git(root,['rev-parse','HEAD']),changed=new Set([...git(root,['diff','--no-renames','--name-only','-z','HEAD']).split('\0'),...git(root,['ls-files','--others','--exclude-standard','-z']).split('\0')].filter(Boolean));
 const readBase=baseline(root),deleted=new Set(git(root,['diff','--no-renames','--name-only','--diff-filter=D','-z','HEAD']).split('\0').filter(Boolean));
 const entries=[];for(const file of [...changed].sort()){
  if(file.startsWith(destination+'/'))continue;
  if(!allowed(file,kind))throw Error('Lähdehaku muutti kiellettyä tiedostoa: '+file);
  if(deleted.has(file)){
   if(!P.partPattern.test(file))throw Error('Automaattihaku ei saa poistaa aineistotiedostoa: '+file);
   const old=readBase(file);P.checkPart(file,old);entries.push({file,remove:true,sha256:digest(old),bytes:old.length});continue;
  }
  const bytes=fs.readFileSync(safeFile(root,file));validateContent(file,bytes);const target=path.join(root,destination,'payload',file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,bytes);
  entries.push({file,sha256:digest(bytes),bytes:bytes.length,content:bytes});
 }
 checkRotation(entries,readBase);
 const result={version:1,base,kind,files:entries.map(({content,...entry})=>entry)};fs.mkdirSync(path.join(root,destination),{recursive:true});fs.writeFileSync(path.join(root,destination,'manifest.json'),JSON.stringify(result,null,2)+'\n');return result;
}
function inspect(root,candidate,kind){
 const m=JSON.parse(fs.readFileSync(safeFile(candidate,'manifest.json'),'utf8'));
 if(m.version!==1||m.kind!==kind||!/^[a-f0-9]{40}$/.test(m.base)||!Array.isArray(m.files)||m.files.length>20000||new Set(m.files.map(e=>e.file)).size!==m.files.length)throw Error('Aineistoehdotuksen hakemisto ei kelpaa');
 if(git(root,['rev-parse','HEAD'])!==m.base)throw Object.assign(Error('Päähaara muuttui haun aikana. Aineistoa ei ylikirjoitettu; käynnistä haku uudelleen.'),{code:'STALE_BASE'});
 const readBase=baseline(root);let total=0;const files=[],removals=[],entries=[];for(const e of m.files){if(!allowed(e.file,kind)||!Number.isSafeInteger(e.bytes)||e.bytes<0||e.bytes>128*1024*1024)throw Error('Ehdotuksen tiedostoraja ei kelpaa');total+=e.bytes;if(total>512*1024*1024)throw Error('Aineistoehdotus on liian suuri');if(Object.hasOwn(e,'remove')){if(e.remove!==true||!P.partPattern.test(e.file))throw Error('Aineistopoisto ei kelpaa');const old=readBase(e.file);if(!old||old.length!==e.bytes||digest(old)!==e.sha256)throw Error('Poistettavan tiedoston tarkistussumma ei täsmää');removals.push(e.file);entries.push(e);continue;}const bytes=fs.readFileSync(safeFile(candidate,'payload/'+e.file));if(bytes.length!==e.bytes||digest(bytes)!==e.sha256)throw Error('Aineistoehdotuksen tarkistussumma ei täsmää');validateContent(e.file,bytes);files.push([e.file,bytes]);entries.push({...e,content:bytes});}
 checkRotation(entries,readBase);return{manifest:m,files,removals};
}
async function publish({github,context,core,root='.',candidate='candidate',kind,protectedMain=false,attempt=Number(process.env.GITHUB_RUN_ATTEMPT||1)}){
 if(protectedMain&&(!Number.isSafeInteger(attempt)||attempt<1||attempt>1000))throw Error('Aineistoajon yritystunnus ei kelpaa');
 let checked;try{checked=inspect(root,candidate,kind);}catch(error){
  if(error.code!=='STALE_BASE')throw error;
  core.notice?.('Aineiston tallennus ohitettiin turvallisesti: päähaara muuttui haun aikana. Vanha ehdotus ei korvaa uudempia tietoja. Uusi haku käyttää uusinta päähaaraa; hakuraportti säilyy.');
  core.setOutput('stale','true');core.setOutput('revision','');core.setOutput('pull_request','');return {stale:true};
 }
 if(!checked.manifest.files.length){core.setOutput('revision',checked.manifest.base);core.setOutput('pull_request','');return;}
 for(const [file,bytes]of checked.files){const target=path.join(root,file);fs.mkdirSync(path.dirname(target),{recursive:true});if(fs.existsSync(target)&&fs.lstatSync(target).isSymbolicLink()||!fs.realpathSync(path.dirname(target)).startsWith(fs.realpathSync(root)+path.sep)&&fs.realpathSync(path.dirname(target))!==fs.realpathSync(root))throw Error('Tallennuksen kohde ei kelpaa');fs.writeFileSync(target,bytes);}
 for(const file of checked.removals){const target=safeFile(root,file),old=checked.manifest.files.find(entry=>entry.file===file);if(digest(fs.readFileSync(target))!==old.sha256)throw Error('Poistettava tiedosto muuttui tallennuksen aikana');fs.unlinkSync(target);}
 git(root,['add','--',...checked.manifest.files.map(entry=>entry.file)]);
 const staged=git(root,['diff','--cached','--no-renames','--name-only','-z']).split('\0').filter(Boolean);if(staged.length!==checked.manifest.files.length||staged.some(file=>!allowed(file,kind)))throw Error('Muutospakettiin sisältyy muuta kuin sallittua aineistoa');
 git(root,['config','user.name','github-actions[bot]']);git(root,['config','user.email','41898282+github-actions[bot]@users.noreply.github.com']);
 const title=kind==='calendar'?'Päivitä Painiliiton kisakalenteri automaattihaulla':'Päivitä kilpailut ja ottelut automaattihaulla';git(root,['commit','-m',title]);const revision=git(root,['rev-parse','HEAD']);
 if(!protectedMain){git(root,['push','origin','HEAD:main']);core.setOutput('revision',revision);core.setOutput('pull_request','');return;}
 // A rerun may regenerate timestamps or use a newer accepted base. Preserve
 // the first attempt's branch instead of pushing a different commit over it.
 const branch='auto-'+kind+'-'+String(context.runId)+(attempt>1?'-r'+attempt:'');git(root,['push','origin','HEAD:refs/heads/'+branch]);
 const {data:pr}=await github.rest.pulls.create({...context.repo,head:branch,base:'main',title,body:'Automaattinen aineistoehdotus. Sisältää vain sallittuja '+(kind==='calendar'?'kalenteri':'kilpailu- ja ottelu')+'tiedostoja. Pakolliset testit ajetaan ennen yhdistämistä. Ei muutoksia sivuston ohjelmakoodiin tai työnkulkuihin.'});
 await github.rest.actions.createWorkflowDispatch({...context.repo,workflow_id:'mobile-tests.yml',ref:branch,inputs:{revision,auto_pr:String(pr.number)}});
 core.setOutput('revision',revision);core.setOutput('pull_request',String(pr.number));
}
module.exports={allowed,prepare,inspect,publish,validateContent};if(require.main===module)console.log(JSON.stringify(prepare(process.argv[2]||'.',process.argv[3]||'candidate',process.argv[4]||'results')));
