'use strict';
// A full-size recovery drill. Only a fresh temporary copy is ever modified.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const D=require('./review-data.cjs'),Q=require('./review-core.cjs'),S=require('./restore-data.cjs');
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const python=process.env.PAINI_PYTHON||'python3',source=path.resolve(process.argv[2]||path.join(__dirname,'..')),scratch=fs.mkdtempSync(path.join(os.tmpdir(),'paini-real-restore-'));
const protectedFiles=['data.js','ottelut-data.js','tietokanta.sqlite.gz','tietovarasto/index.json','muutosjono.json','hyvaksyntapaatokset.json','tietovarasto/lahdehistoria.jsonl'];
const fingerprints=()=>Object.fromEntries(protectedFiles.filter(file=>fs.existsSync(path.join(source,file))).map(file=>[file,hash(fs.readFileSync(path.join(source,file)))]));
const before=fingerprints(),started=Date.now();
function copy(file){const from=path.join(source,file),to=path.join(scratch,file);if(!fs.existsSync(from))return;assert.equal(fs.lstatSync(from).isSymbolicLink(),false,'Input must be a regular file');fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(from,to);}
function databaseReport(root){return JSON.parse(execFileSync(python,['-c',`import importlib.util,json,sys,hashlib
s=importlib.util.spec_from_file_location('d',sys.argv[1]);d=importlib.util.module_from_spec(s);s.loader.exec_module(d)
with d.connection(sys.argv[2]) as db:
 integrity=db.execute('pragma integrity_check').fetchone()[0];foreign=db.execute('pragma foreign_key_check').fetchall()
 assert integrity=='ok' and not foreign
 print(json.dumps({'integrity':integrity,'foreignKeyErrors':len(foreign),'placements':db.execute('select count(*) from placements').fetchone()[0],'matches':db.execute('select count(*) from matches').fetchone()[0],'sourceVersions':db.execute('select count(*) from source_versions').fetchone()[0],'sourceFingerprint':hashlib.sha256(json.dumps(db.execute('select id,source,sha256,fetched_at from source_versions order by id').fetchall(),ensure_ascii=False,separators=(',',':')).encode()).hexdigest()}))
`,path.join(__dirname,'shared-database.py'),root],{maxBuffer:1024*1024}));}
try{
 for(const file of ['data.js','ottelut-data.js','athlete-registry.js','calendar-data.json','tulosmuutokset.json','kattavuushistoria.json','tietokanta.sqlite.gz','muutosjono.json','hyvaksyntapaatokset.json','tietovarasto/lahdehistoria.jsonl'])copy(file);
 const sourceBlobs=path.join(source,'tietovarasto/lahteet');if(fs.existsSync(sourceBlobs))fs.cpSync(sourceBlobs,path.join(scratch,'tietovarasto/lahteet'),{recursive:true,dereference:false});
 const expectedDatabase=databaseReport(scratch);
 const baseline=D.load(scratch),expected={competitions:JSON.stringify(baseline.data.competitions),registry:JSON.stringify(baseline.data.athleteRegistry),bouts:JSON.stringify(baseline.bouts)};
 Q.snapshot(scratch,'full-size-baseline');const changed=baseline.data;changed.competitions[0].rows[0].place=Number(changed.competitions[0].rows[0].place||0)+1;fs.writeFileSync(path.join(scratch,'data.js'),baseline.R.exportSource(changed));
 const restored=S.restore(scratch,1);assert.equal(restored.applied,true);
 const actual=D.load(scratch);assert.equal(JSON.stringify(actual.data.competitions),expected.competitions);assert.equal(JSON.stringify(actual.data.athleteRegistry),expected.registry);assert.equal(JSON.stringify(actual.bouts),expected.bouts);actual.R.validate(actual.data);D.validateBouts(actual.data,actual.bouts,actual.R);
 const db=databaseReport(scratch);assert.equal(db.sourceVersions,expectedDatabase.sourceVersions);assert.equal(db.sourceFingerprint,expectedDatabase.sourceFingerprint);
 assert.equal(db.placements,actual.R.rows(actual.data).length);assert.equal(db.matches,actual.bouts.matches.length);const history=fs.readFileSync(path.join(source,'tietovarasto/lahdehistoria.jsonl'),'utf8');assert.equal(fs.readFileSync(path.join(scratch,'tietovarasto/lahdehistoria.jsonl'),'utf8'),history);assert.ok(db.sourceVersions>=history.split('\n').filter(Boolean).length);
 const manifest=JSON.parse(fs.readFileSync(path.join(scratch,'aineisto-manifest.json'))),indexBytes=fs.readFileSync(path.join(scratch,manifest.files.results.file));assert.equal(hash(indexBytes),manifest.files.results.sha256);const parts=JSON.parse(indexBytes).parts;for(const part of parts)assert.equal(hash(fs.readFileSync(path.join(scratch,part.file))),part.sha256);
 assert.deepEqual(fingerprints(),before,'The real project must remain untouched');
 console.log(JSON.stringify({version:1,sourceUntouched:true,restored:true,competitions:actual.data.competitions.length,...db,resultPartsVerified:parts.length,allPlacementFieldsAndIdsEqual:true,entireRegistryEqual:true,allBoutFieldsAndIdsEqual:true,durationMs:Date.now()-started},null,2));
}finally{fs.rmSync(scratch,{recursive:true,force:true});assert.deepEqual(fingerprints(),before,'The real project must remain untouched even after failure');}
