const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawn}=require('node:child_process'),E=require('../export-pwa.cjs');
async function releases({legacy=false}={}){
 const source=path.resolve(__dirname,'../..'),root=fs.mkdtempSync(path.join(os.tmpdir(),'paini-pwa-release-')),copy=file=>{const target=path.join(root,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(path.join(source,file),target);};
 for(const entry of JSON.parse(fs.readFileSync(path.join(source,'pwa-assets.json'))).files)copy(entry.file);
 for(const file of ['aineisto-manifest.json','kattavuus.json','kattavuushistoria.json','ottelut-public.json','calendar-data.json','calendar-manifest.json','etusivu-aineisto.json','tulokset/index.json'])copy(file);
 for(const part of JSON.parse(fs.readFileSync(path.join(source,'tulokset/index.json'))).parts)copy(part.file);
 fs.mkdirSync(path.join(root,'tools'));copy('tools/export-pwa.cjs');
 function publish(name,old=false){for(const file of ['index.html','pwa.js'])copy(file);fs.writeFileSync(path.join(root,'index.html'),fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/connect-src 'self'[^;]*;/,"connect-src 'self';").replace('</head>','<meta name="test-release" content="'+name+'"></head>'));if(old)fs.copyFileSync(path.join(source,'tools/fixtures/pwa/legacy-pwa.js'),path.join(root,'pwa.js'));fs.copyFileSync(path.join(source,old?'tools/fixtures/pwa/legacy-worker.js':'tools/service-worker-template.js'),path.join(root,'tools/service-worker-template.js'));delete require.cache[require.resolve(path.join(root,'tools/export-pwa.cjs'))];return require(path.join(root,'tools/export-pwa.cjs')).build(root).version;}
 const first=publish('A',legacy),child=spawn(process.env.PAINI_PYTHON||'python3',['tools/pwa-test-server.py','--root',root],{cwd:source,env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'}});let stopped=false;const done=new Promise(resolve=>child.once('exit',resolve));let stderr='';child.stderr.on('data',c=>stderr+=c);
 const address=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('test origin '+stderr)),15000);child.stdout.on('data',c=>{const url=String(c).match(/http:\/\/127\.0\.0\.1:\d+\//);if(url){clearTimeout(timer);resolve(url[0]);}});child.once('error',reject);});
 return{root,address,first,publish,async stop(){if(!stopped){stopped=true;child.kill();await done;}},async close(){await this.stop();fs.rmSync(root,{recursive:true,force:true});}};
}
module.exports={releases};
