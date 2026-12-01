'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
test('O01 clearing this app retains other project cache entries',async()=>{
 let handler;const own='https://example.test/paini/',other='https://example.test/other/',removed=[];
 const keys=[own+'data?v=1',other+'data?v=1'];const element={textContent:'',addEventListener:(event,fn)=>handler=fn};
 vm.runInNewContext(fs.readFileSync('storage-settings.js','utf8'),{document:{getElementById:()=>element},URL,location:{href:own+'tietosuoja.html'},localStorage:{removeItem(){}},sessionStorage:{removeItem(){}},navigator:{serviceWorker:{getRegistrations:async()=>[]}},caches:{keys:async()=>['paini-data-v1','paini-calendar-v1','other-cache'],open:async()=>({keys:async()=>keys.map(url=>({url})),delete:async r=>removed.push(r.url)}),delete:async name=>removed.push(name)}});
 await handler();assert.equal(removed.length,2);assert.ok(removed.every(url=>url.startsWith(own)));assert.ok(!element.textContent.includes('ei voitu'));
});
test('O07 admin merge preserves special JSON keys without changing the object prototype',()=>{
 const A=require('../admin-export.js'),base=JSON.parse('{"__proto__":{"value":0},"x":0}'),ours=structuredClone(base),latest=structuredClone(base);ours.__proto__.value=1;latest.x=2;const saved=A.merge(base,ours,latest);assert.equal(Object.getPrototypeOf(saved),Object.prototype);assert.equal(Object.hasOwn(saved,'__proto__'),true);assert.equal(saved.__proto__.value,1);assert.equal(saved.x,2);
});
test('O08 a result part must match its declared kind, even with a correct hash',async()=>{
 const IO=require('../data-access.js'),hash=async t=>crypto.createHash('sha256').update(t).digest('hex'),part='[]',sha=await hash(part),index=JSON.stringify({version:2,competitionCount:0,athleteCount:0,parts:[{kind:'athletes',file:'tulokset/competitions-'+sha+'.json',sha256:sha}]}),coverage=JSON.stringify({resultsVersion:null,total:{competitions:0}}),m={version:2,revision:'a'.repeat(64),files:{results:{file:'tulokset/index.json',sha256:await hash(index)},coverage:{file:'kattavuus.json',sha256:await hash(coverage)},bouts:{file:'ottelut-public.json',sha256:'b'.repeat(64)}}};
 const io=IO.create({base:'https://example.test/',hash,fetch:async u=>({ok:true,text:async()=>new URL(u).pathname.endsWith('index.json')?index:coverage})});await assert.rejects(io.bundle(m),/osaviite/);
});
test('O09 public bout export rejects malformed scores and unknown victory codes',()=>{
 const E=require('./export-bouts.cjs'),key='https://turniereklassisch.ringerdb.de/VT/2026/FI/test/indexFIN.htm',data={version:2,competitions:[{key}],participants:[{resultId:'a',competition:key},{resultId:'b',competition:key}],matches:[{id:'m',competition:key,red:'a',blue:'b',winner:'a',code:'PV',points:[4,2],source:key.replace('indexFIN.htm','FIN30.htm')}],excluded:[]};assert.equal(E.pack(data).matches.length,1);
 for(const points of [[-1,2],[1],[1.5,2],[Number.MAX_SAFE_INTEGER+1,0]]){const d=structuredClone(data);d.matches[0].points=points;assert.throws(()=>E.pack(d),/pisteet/);}data.matches[0].code='UNKNOWN';assert.throws(()=>E.pack(data),/voittotapa/);
});
test('O10 unsupported transaction files are refused before a journal or any writes',()=>{
 const Q=require('./review-core.cjs'),root=fs.mkdtempSync(path.join(os.tmpdir(),'paini-invalid-transaction-'));try{fs.writeFileSync(path.join(root,'data.js'),'before');assert.throws(()=>Q.transaction(root,new Map([['data.js','after'],['unexpected.json','bad']])),/tiedostoviite/);assert.equal(fs.readFileSync(path.join(root,'data.js'),'utf8'),'before');assert.equal(fs.existsSync(path.join(root,'unexpected.json')),false);assert.equal(fs.existsSync(path.join(root,'.paini-transaction.json')),false);}finally{fs.rmSync(root,{recursive:true,force:true});}
});
test('release artifact retains application and source resources but excludes development files and raw backups',()=>{
 execFileSync(process.env.PAINI_PYTHON||'python3',['-c',`import importlib.util,pathlib,tempfile,json
s=importlib.util.spec_from_file_location('pages','tools/build-pages.py');p=importlib.util.module_from_spec(s);s.loader.exec_module(p)
with tempfile.TemporaryDirectory() as t:
 root=pathlib.Path(t)/'repo';root.mkdir();names=['index.html','sw.js','pwa-assets.json','script.js','yllapito.html','data.js','tools/private.py','varmuuskopiot/old.js','data-3.js','.github/workflows/test.yml','tietovarasto/versiot/'+('a'*64)+'.gz','tietovarasto/versiot/'+('c'*64)+'.gz','tietovarasto/lahteet/'+('b'*64)+'.gz']
 for name in names:
  f=root/name;f.parent.mkdir(parents=True,exist_ok=True);f.write_text(json.dumps({'files':[{'file':'script.js'}]}) if name=='pwa-assets.json' else 'fixture')
 index=root/'tietovarasto/index.json';index.write_text(json.dumps({'version':1,'versions':[{'file':'data.js','sha256':'a'*64,'blob':'tietovarasto/versiot/'+('a'*64)+'.gz'}]}));names.append('tietovarasto/index.json')
 out=pathlib.Path(t)/'site';p.build(root,out,names)
 assert (out/'script.js').exists() and (out/'yllapito.html').exists() and (out/'data.js').exists()
 assert not (out/'tools').exists() and not (out/'varmuuskopiot').exists() and not (out/'data-3.js').exists() and not (out/'.github').exists()
 assert (out/'tietovarasto/lahteet'/('b'*64+'.gz')).exists() and (out/'tietovarasto/versiot'/('a'*64+'.gz')).exists() and not (out/'tietovarasto/versiot'/('c'*64+'.gz')).exists()
 (root/'script.js').unlink();(root/'script.js').symlink_to(root/'data.js')
 try:p.build(root,pathlib.Path(t)/'unsafe',names)
 except ValueError:pass
 else:raise AssertionError('Symlink entered publication')
 assert not (pathlib.Path(t)/'unsafe').exists()
`],{stdio:'pipe'});
});
