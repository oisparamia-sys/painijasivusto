'use strict';
// No code from a downloaded candidate is ever executed by the write-enabled job.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const results=new Set(['data.js','ottelut-data.js','tietokanta.sqlite.gz','tietokanta-tila.json','database-public-index.json','database-issues.json','etusivu-aineisto.json','haun-tila.json','hakuraportti.md','ottelut-raportti.json','ottelut-raportti.md','ottelut-public.json','ottelut-manifest.json','kattavuus.json','kattavuushistoria.json','aineisto-manifest.json','muutosjono.json','hyvaksyntapaatokset.json','tietovarasto/index.json','tietovarasto/lahdehistoria.jsonl']);
const calendar=new Set(['calendar-data.json','calendar-report.json','calendar-manifest.json']);
const git=(root,args)=>execFileSync('git',args,{cwd:root,maxBuffer:32*1024*1024}).toString().trim();
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
function allowed(file,kind){return typeof file==='string'&&!file.includes('..')&&!file.includes('\\')&&!file.startsWith('/')&&(kind==='calendar'?calendar.has(file):kind==='results'&&(results.has(file)||/^tulokset\/(?:index|(?:competitions|athletes)-[a-f0-9]{64})\.json$/.test(file)||/^tietovarasto\/(?:lahteet|versiot)\/[a-f0-9]{64}\.gz$/.test(file)));}
function safeFile(root,file){const p=path.resolve(root,file);if(!p.startsWith(path.resolve(root)+path.sep)||fs.lstatSync(p).isSymbolicLink()||!fs.lstatSync(p).isFile()||!fs.realpathSync(p).startsWith(fs.realpathSync(root)+path.sep))throw Error('Aineistoehdotuksen tiedostoviite ei kelpaa');return p;}
function validateContent(file,bytes){
 if(file==='data.js'){require('../data-access.js').parseResults(bytes.toString('utf8'));}
 else if(file==='ottelut-data.js'){const m=bytes.toString('utf8').match(/^\s*(?:["']use strict["'];\s*)?window\.PAINI_BOUTS_DATA\s*=\s*([\s\S]*?)\s*;?\s*$/);if(!m)throw Error('Otteluaineisto ei ole pelkkä JSON-asiakirja');JSON.parse(m[1]);}
 else if(file.endsWith('.json'))JSON.parse(bytes.toString('utf8'));
 else if(file.endsWith('.jsonl'))for(const line of bytes.toString('utf8').split('\n').filter(Boolean))JSON.parse(line);
}
function prepare(root='.',destination='candidate',kind='results'){
 if(!['results','calendar'].includes(kind))throw Error('Tuntematon päivityslaji');
 const base=git(root,['rev-parse','HEAD']),changed=new Set([...git(root,['diff','--name-only','-z','HEAD']).split('\0'),...git(root,['ls-files','--others','--exclude-standard','-z']).split('\0')].filter(Boolean));
 const entries=[];for(const file of [...changed].sort()){
  if(file.startsWith(destination+'/'))continue;
  if(!allowed(file,kind))throw Error('Lähdehaku muutti kiellettyä tiedostoa: '+file);
  if(!fs.existsSync(path.join(root,file)))throw Error('Automaattihaku ei saa poistaa aineistotiedostoa: '+file);
  const bytes=fs.readFileSync(safeFile(root,file));validateContent(file,bytes);const target=path.join(root,destination,'payload',file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,bytes);
  entries.push({file,sha256:digest(bytes),bytes:bytes.length});
 }
 const result={version:1,base,kind,files:entries};fs.mkdirSync(path.join(root,destination),{recursive:true});fs.writeFileSync(path.join(root,destination,'manifest.json'),JSON.stringify(result,null,2)+'\n');return result;
}
function inspect(root,candidate,kind){
 const m=JSON.parse(fs.readFileSync(safeFile(candidate,'manifest.json'),'utf8'));
 if(m.version!==1||m.kind!==kind||!/^[a-f0-9]{40}$/.test(m.base)||!Array.isArray(m.files)||m.files.length>20000||new Set(m.files.map(e=>e.file)).size!==m.files.length)throw Error('Aineistoehdotuksen hakemisto ei kelpaa');
 if(git(root,['rev-parse','HEAD'])!==m.base)throw Error('Päähaara muuttui haun aikana. Aineistoa ei ylikirjoitettu; käynnistä haku uudelleen.');
 let total=0;const files=[];for(const e of m.files){if(!allowed(e.file,kind)||!Number.isSafeInteger(e.bytes)||e.bytes<0||e.bytes>128*1024*1024)throw Error('Ehdotuksen tiedostoraja ei kelpaa');total+=e.bytes;if(total>512*1024*1024)throw Error('Aineistoehdotus on liian suuri');const bytes=fs.readFileSync(safeFile(candidate,'payload/'+e.file));if(bytes.length!==e.bytes||digest(bytes)!==e.sha256)throw Error('Aineistoehdotuksen tarkistussumma ei täsmää');validateContent(e.file,bytes);files.push([e.file,bytes]);}
 return{manifest:m,files};
}
async function publish({github,context,core,root='.',candidate='candidate',kind,protectedMain=false}){
 const checked=inspect(root,candidate,kind);if(!checked.files.length){core.setOutput('revision',checked.manifest.base);core.setOutput('pull_request','');return;}
 for(const [file,bytes]of checked.files){const target=path.join(root,file);fs.mkdirSync(path.dirname(target),{recursive:true});if(fs.existsSync(target)&&fs.lstatSync(target).isSymbolicLink()||!fs.realpathSync(path.dirname(target)).startsWith(fs.realpathSync(root)+path.sep)&&fs.realpathSync(path.dirname(target))!==fs.realpathSync(root))throw Error('Tallennuksen kohde ei kelpaa');fs.writeFileSync(target,bytes);}
 git(root,['add','--',...checked.files.map(([file])=>file)]);
 const staged=git(root,['diff','--cached','--name-only','-z']).split('\0').filter(Boolean);if(staged.length!==checked.files.length||staged.some(file=>!allowed(file,kind)))throw Error('Muutospakettiin sisältyy muuta kuin sallittua aineistoa');
 git(root,['config','user.name','github-actions[bot]']);git(root,['config','user.email','41898282+github-actions[bot]@users.noreply.github.com']);
 const title=kind==='calendar'?'Päivitä Painiliiton kisakalenteri automaattihaulla':'Päivitä kilpailut ja ottelut automaattihaulla';git(root,['commit','-m',title]);const revision=git(root,['rev-parse','HEAD']);
 if(!protectedMain){git(root,['push','origin','HEAD:main']);core.setOutput('revision',revision);core.setOutput('pull_request','');return;}
 const branch='auto-'+kind+'-'+String(context.runId);git(root,['push','origin','HEAD:refs/heads/'+branch]);
 const {data:pr}=await github.rest.pulls.create({...context.repo,head:branch,base:'main',title,body:'Automaattinen aineistoehdotus. Sisältää vain sallittuja '+(kind==='calendar'?'kalenteri':'kilpailu- ja ottelu')+'tiedostoja. Pakolliset testit ajetaan ennen yhdistämistä. Ei muutoksia sivuston ohjelmakoodiin tai työnkulkuihin.'});
 await github.rest.actions.createWorkflowDispatch({...context.repo,workflow_id:'mobile-tests.yml',ref:branch,inputs:{revision,auto_pr:String(pr.number)}});
 core.setOutput('revision',revision);core.setOutput('pull_request',String(pr.number));
}
module.exports={allowed,prepare,inspect,publish,validateContent};if(require.main===module)console.log(JSON.stringify(prepare(process.argv[2]||'.',process.argv[3]||'candidate',process.argv[4]||'results')));
