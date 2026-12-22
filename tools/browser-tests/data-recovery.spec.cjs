const {test,expect}=require('./_fixtures.cjs'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawn}=require('node:child_process'),{releases}=require('./_pwa-releases.cjs'),{athleteView}=require('./_navigation.cjs');
test.use({serviceWorkers:'allow'});
const digest=text=>crypto.createHash('sha256').update(text).digest('hex');
async function restart(root,address){
 const child=spawn(process.env.PAINI_PYTHON||'python3',['tools/pwa-test-server.py','--root',root,'--port',new URL(address).port],{cwd:path.resolve(__dirname,'../..'),env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'}}),done=new Promise(resolve=>child.once('exit',resolve));let errors='';child.stderr.on('data',d=>errors+=d);
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Restart failed: '+errors)),15000);child.stdout.on('data',d=>{if(String(d).includes(address)){clearTimeout(timer);resolve();}});child.once('error',reject);});return{stop:async()=>{child.kill();await done;}};
}
async function publishData(root,label){
 const IO=require('../../data-access.js'),manifest=JSON.parse(fs.readFileSync(path.join(root,'aineisto-manifest.json'),'utf8'));
 const io=IO.create({base:'https://fixture.invalid/',hash:async text=>digest(text),fetch:async url=>{const text=fs.readFileSync(path.join(root,new URL(url).pathname.slice(1)),'utf8');return{ok:true,text:async()=>text,json:async()=>JSON.parse(text)};}});
 const bundle=await io.bundle(manifest),data=bundle.data;data.exportedAt='2026-12-05T12:00:0'+label+'.000Z';data.competitions[0].title+=' · palautumiskoe '+label;bundle.coverage.resultsVersion=data.exportedAt;
 manifest.files.results=require('../export-results.cjs').build(data,root);const coverage=JSON.stringify(bundle.coverage);fs.writeFileSync(path.join(root,'kattavuus.json'),coverage);manifest.files.coverage.sha256=digest(coverage);manifest.revision=digest(JSON.stringify(manifest.files));fs.writeFileSync(path.join(root,'aineisto-manifest.json'),JSON.stringify(manifest));return manifest;
}
async function ready(page){await page.waitForFunction(()=>window.PAINI_PAGE_STATE&&window.PAINI_OFFLINE_CACHE?.state==='ready');}
test('a real stopped origin recovers automatically; cached startup and a bad hash preserve the last verified data',async({page})=>{
 test.setTimeout(180000);const server=await releases();let running;try{
  await page.goto(server.address);await ready(page);await page.waitForFunction(async()=>{await navigator.serviceWorker.ready;return !!navigator.serviceWorker.controller;});const ids=()=>page.evaluate(async()=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(window.PAINI_SHARED_DATA.competitions.flatMap(c=>c.rows.map(r=>r.resultId)).sort().join('\n'))))).map(n=>n.toString(16).padStart(2,'0')).join(''));const before=await ids();
  await athleteView(page,'results');await page.locator('#search').fill('Tahir');await page.locator('#search').press('Escape');await page.locator('#search').blur();await server.stop();await page.evaluate(()=>window.dispatchEvent(new Event('online')));await expect(page.locator('#data-refresh-status')).toContainText('Aiemmat tiedot');
  const b=await publishData(server.root,'1');running=await restart(server.root,server.address);await page.waitForFunction(rev=>window.PAINI_DATA_ACCESS.current.revision===rev,b.revision,{timeout:30000});await ready(page);await expect(page.locator('#search')).toHaveValue('Tahir');expect(await ids()).toBe(before);
  await running.stop();running=null;await page.reload();await ready(page);await expect(page.locator('#data-refresh-status')).toContainText('Aiemmin ladatut');expect(await page.evaluate(()=>window.PAINI_DATA_ACCESS.current.revision)).toBe(b.revision);
  const c=await publishData(server.root,'2'),index=fs.readFileSync(path.join(server.root,'tulokset/index.json'),'utf8');fs.writeFileSync(path.join(server.root,'tulokset/index.json'),'not the verified body');running=await restart(server.root,server.address);await expect(page.locator('#data-refresh-status')).toContainText('Uusia tietoja ei voitu ladata',{timeout:15000});expect(await page.evaluate(()=>window.PAINI_DATA_ACCESS.current.revision)).toBe(b.revision);expect(await ids()).toBe(before);
  // The first outage above verifies unprompted retries. Here test a real reconnect
  // after integrity is repaired, rather than racing the 30s backoff with a 30s assertion.
  fs.writeFileSync(path.join(server.root,'tulokset/index.json'),index);await page.evaluate(()=>window.dispatchEvent(new Event('online')));await page.waitForFunction(rev=>window.PAINI_DATA_ACCESS.current.revision===rev,c.revision,{timeout:30000});await ready(page);await expect(page.locator('#data-refresh-status')).toHaveText('Tiedot päivittyvät automaattisesti.');await expect(page.locator('#search')).toHaveValue('Tahir');expect(await ids()).toBe(before);
 }finally{if(running)await running.stop();await server.close();}
});
