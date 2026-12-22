'use strict';
// Usage: node tools/restore-data.cjs list|preview|apply <project-directory> [run-number]
// Run numbers are one-based positions in tietovarasto/index.json, oldest first.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),crypto=require('node:crypto'),zlib=require('node:zlib');
const {execFileSync}=require('node:child_process');
const Q=require('./review-core.cjs'),D=require('./review-data.cjs'),E=require('./export-bouts.cjs');
const digest=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
function index(root){
 const value=JSON.parse(fs.readFileSync(path.join(root,'tietovarasto/index.json'),'utf8'));
 if(value.version!==1||!Array.isArray(value.runs)||!Array.isArray(value.versions))throw Error('Tietovaraston hakemisto ei kelpaa');
 return value;
}
function list(root='.'){
 return index(root).runs.map((run,i)=>({number:i+1,at:run.at,label:run.label}));
}
function archived(root,store,run,file){
 const sha=run.refs?.[file];
 if(!/^[a-f0-9]{64}$/.test(sha||''))throw Error('Tallennuspisteestä puuttuu '+file);
 const entry=store.versions.find(v=>v.file===file&&v.sha256===sha);
 if(!entry||entry.blob!=='tietovarasto/versiot/'+sha+'.gz')throw Error('Varmuuskopion viite ei kelpaa: '+file);
 const bytes=zlib.gunzipSync(fs.readFileSync(path.join(root,entry.blob)));
 if(digest(bytes)!==sha)throw Error('Varmuuskopion tarkistussumma ei täsmää: '+file);
 return bytes;
}
function prepare(root,number){
 const store=index(root);
 if(!Number.isSafeInteger(number)||number<1||number>store.runs.length)throw Error('Valitse olemassa oleva tallennuspisteen numero');
 const run=store.runs[number-1],files=new Map(),context={window:{}};
 for(const file of ['data.js','ottelut-data.js']){
  const bytes=archived(root,store,run,file);files.set(file,bytes);
  vm.runInNewContext(bytes.toString('utf8'),context,{timeout:15000});
 }
 const registryContext={window:{}};
 vm.runInNewContext(fs.readFileSync(path.join(root,'athlete-registry.js'),'utf8'),registryContext,{timeout:15000});
 const R=registryContext.window.PainiRegistry,data=context.window.PAINI_SHARED_DATA,bouts=context.window.PAINI_BOUTS_DATA;
 // Never recycle a number that has existed in the current data or any snapshot.
 // A restored result set is historical; the identity allocation ceiling is not.
 const registries=[D.load(root).data.athleteRegistry];
 for(const entry of store.versions.filter(v=>v.file==='data.js')){
  const snapshot={window:{}};const runRef={refs:{'data.js':entry.sha256}};
  try{vm.runInNewContext(archived(root,store,runRef,'data.js').toString('utf8'),snapshot,{timeout:15000});}catch(error){throw Error('Varmuuskopion tarkistus epäonnistui: '+error.message);}
  registries.push(snapshot.window.PAINI_SHARED_DATA.athleteRegistry);
 }
 let raised=false;for(const field of ['nextAthlete','nextResult']){const value=Math.max(data.athleteRegistry[field],...registries.map(r=>r[field]));raised ||= value!==data.athleteRegistry[field];data.athleteRegistry[field]=value;}
 if(raised)files.set('data.js',Buffer.from(R.exportSource(data)));
 R.validate(data);
 if(!bouts||bouts.version!==2)throw Error('Tallennuspisteen otteluaineisto puuttuu tai sen versio ei kelpaa');
 D.validateBouts(data,bouts,R);
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'paini-restore-'));
 try{
  fs.writeFileSync(path.join(temp,'ottelut-data.js'),files.get('ottelut-data.js'));
  fs.writeFileSync(path.join(temp,'data.js'),files.get('data.js'));
  for(const name of ['calendar-data.json','tulosmuutokset.json'])if(fs.existsSync(path.join(root,name)))fs.copyFileSync(path.join(root,name),path.join(temp,name));
  if(fs.existsSync(path.join(root,'tietokanta.sqlite.gz'))){
   const archive=path.join(temp,'tietovarasto');fs.mkdirSync(archive);
   for(const name of ['index.json','lahdehistoria.jsonl'])if(fs.existsSync(path.join(root,'tietovarasto',name)))fs.copyFileSync(path.join(root,'tietovarasto',name),path.join(archive,name));
   if(!fs.existsSync(path.join(archive,'lahdehistoria.jsonl'))){fs.writeFileSync(path.join(archive,'lahdehistoria.jsonl'),'');files.set('tietovarasto/lahdehistoria.jsonl',Buffer.alloc(0));}
   // The database deliberately refuses archive paths escaping this workspace.
   // Materialize source blobs inside the private recovery copy; never weaken
   // that boundary with links back into the live project. Snapshot versions
   // have already been verified above and are not inputs to database rebuild.
   const blobs=path.join(root,'tietovarasto','lahteet');
   if(fs.existsSync(blobs)){
    if(!fs.lstatSync(blobs).isDirectory()||fs.lstatSync(blobs).isSymbolicLink())throw Error('Lähdearkiston hakemistoviite ei kelpaa');
    fs.cpSync(blobs,path.join(archive,'lahteet'),{recursive:true,dereference:false});
   }
   const python=process.env.PAINI_PYTHON||'python3';
   execFileSync(python,['-c',"import importlib.util,sys,pathlib,sqlite3,os; spec=importlib.util.spec_from_file_location('restore_db',sys.argv[3]); db=importlib.util.module_from_spec(spec); spec.loader.exec_module(db); target=pathlib.Path(sys.argv[2])/'.private-shared.sqlite'; source=db.cached_database(sys.argv[1],open_connection=True); output=sqlite3.connect(target); source.backup(output); output.close(); source.close(); os.chmod(target,0o600)",path.resolve(root),temp,path.join(__dirname,'shared-database.py')],{maxBuffer:1024*1024});
   execFileSync(python,[path.join(__dirname,'shared-database.py'),'build','--root',temp],{maxBuffer:1024*1024});
   execFileSync(python,[path.join(__dirname,'competition-feed.py'),'--export-only'],{cwd:temp,maxBuffer:1024*1024});
  }
  if(fs.existsSync(path.join(root,'kattavuushistoria.json')))fs.copyFileSync(path.join(root,'kattavuushistoria.json'),path.join(temp,'kattavuushistoria.json'));
  const parts=path.join(root,'tulokset');if(fs.existsSync(parts)){
   if(!fs.lstatSync(parts).isDirectory()||fs.lstatSync(parts).isSymbolicLink())throw Error('Tulosaineiston hakemistoviite ei kelpaa');
   const target=path.join(temp,'tulokset');fs.mkdirSync(target);
   for(const name of fs.readdirSync(parts))if(/^(?:index|previous-index)\.json$|^(?:athletes|competitions)-[a-f0-9]{64}\.json$/.test(name)){
    const source=path.join(parts,name);if(!fs.lstatSync(source).isFile()||fs.lstatSync(source).isSymbolicLink())throw Error('Tulosaineiston tiedostoviite ei kelpaa');fs.copyFileSync(source,path.join(target,name));
   }
  }
  E.build(temp);
  for(const file of ['ottelut-public.json','ottelut-manifest.json','kattavuus.json','aineisto-manifest.json','etusivu-aineisto.json'])files.set(file,fs.readFileSync(path.join(temp,file)));
  for(const file of ['tietokanta.sqlite.gz','tietokanta-tila.json','database-public-index.json','database-issues.json','kattavuushistoria.json','kisat-public.json','tulosmuutokset.json','database-live.json'])if(fs.existsSync(path.join(temp,file)))files.set(file,fs.readFileSync(path.join(temp,file)));
  for(const file of fs.readdirSync(path.join(temp,'tulokset')))files.set('tulokset/'+file,fs.readFileSync(path.join(temp,'tulokset',file)));
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
 return {files,summary:{number,at:run.at,label:run.label,competitions:data.competitions.length,results:R.rows(data).length,matches:bouts.matches.length,
  changedFiles:[...files].filter(([file,bytes])=>!fs.existsSync(path.join(root,file))||!fs.readFileSync(path.join(root,file)).equals(bytes)).map(([file])=>file)}};
}
function preview(root,number){return prepare(root,number).summary;}
function restoreUnlocked(root,number){
 // Verify the complete pair and build its public view before touching live files.
 const prepared=prepare(root,number);
 if(!prepared.summary.changedFiles.length)return {...prepared.summary,applied:false};
 const previous=new Map([...prepared.files.keys()].map(file=>[file,fs.existsSync(path.join(root,file))?fs.readFileSync(path.join(root,file)):null]));
 // Stop before replacement if the current state cannot be safely archived.
 Q.snapshot(root,'before-restore');
 const written=[];
 try{
  for(const [file,bytes]of prepared.files){fs.mkdirSync(path.dirname(path.join(root,file)),{recursive:true});Q.atomic(path.join(root,file),bytes);written.push(file);}
  Q.snapshot(root,'after-restore');
 }catch(error){
  for(const file of written.reverse()){
   const bytes=previous.get(file);
   if(bytes===null)fs.unlinkSync(path.join(root,file));else Q.atomic(path.join(root,file),bytes);
  }
  throw error;
 }
 return {...prepared.summary,applied:true};
}
if(require.main===module){
 const mode=process.argv[2],root=process.argv[3]||'.',number=Number(process.argv[4]);
 if(!['list','preview','apply'].includes(mode))throw Error('Valitse list, preview tai apply');
 const result=mode==='list'?list(root):mode==='preview'?preview(root,number):restore(root,number);
 console.log(JSON.stringify(result,null,2));
}
module.exports={list,preview,restore};

function restore(root,number){return Q.withLock(root,()=>restoreUnlocked(root,number));}
