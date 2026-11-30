const {athleteView}=require('./_navigation.cjs');
const {test,expect}=require('@playwright/test'),{spawn}=require('node:child_process'),path=require('node:path');
test.use({serviceWorkers:'allow'});
async function installed(page,address='/'){await page.goto(address);await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);await page.waitForFunction(async()=>{await navigator.serviceWorker.ready;return !!navigator.serviceWorker.controller;});await page.waitForFunction(()=>window.PAINI_OFFLINE_CACHE?.state==='ready');}
// WebKit also reports expected offline worker fetch failures as pageerror;
// assert online errors before disconnecting and offline functionality afterward.
// WebKit's setOffline(true) rejects even literal service-worker responses
// (microsoft/playwright#42775). Stop a real dedicated origin on every engine.
async function origin(){
 const child=spawn(process.env.PAINI_PYTHON||'python3',['tools/dev-server.py','--no-open','--port','0'],{cwd:path.resolve(__dirname,'../..'),env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'}}),done=new Promise(resolve=>child.once('exit',resolve));let errors='';child.stderr.on('data',d=>errors+=d);
 const address=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{child.kill();reject(Error('Server startup: '+errors));},15000);child.stdout.on('data',chunk=>{const m=String(chunk).match(/http:\/\/127\.0\.0\.1:\d+\//);if(m){clearTimeout(timer);resolve(m[0]);}});child.once('error',reject);});
 return{address,stop:async()=>{child.kill('SIGTERM');await done;}};
}
test('installed shell reloads offline with verified results, first-opened bouts and calendar without administration data',async({page})=>{
 test.setTimeout(150000);const errors=[],initializationErrors=[];page.on('console',m=>{if(m.type()==='error'&&m.text().startsWith('Painija:')){console.log(m.text());if(m.text().includes('sivun alustus epäonnistui'))initializationErrors.push(m.text());}});page.on('pageerror',e=>{errors.push(e.message);console.error('PWA page error:',e.message)});page.on('requestfailed',r=>console.log('PWA request failed:',r.url(),r.failure()?.errorText));const server=await origin();try{
 await installed(page,server.address);await page.waitForFunction(async()=>!!await (await caches.open('paini-calendar-v1')).match(new URL('calendar-manifest',location.href)));
 await expect(page.locator('#home-view')).toBeVisible();expect(await page.evaluate(()=>!!window.PAINI_BOUTS?.isReady())).toBe(false);expect(errors).toEqual([]);await page.evaluate(async()=>{const cache=await caches.open('paini-data-v1');await cache.delete(new URL('paini-last-manifest',location.href));});await server.stop();for(let reload=0;reload<2;reload++){await athleteView(page,'results');await page.reload();await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE||document.querySelector('#status')?.dataset.kind==='error');expect(await page.locator('#status').getAttribute('data-kind'),await page.locator('#status').innerText()).not.toBe('error');expect(await page.evaluate(()=>window.PAINI_I18N?.language)).toBe('fi');await expect(page.locator('#search-view')).toBeVisible();await page.locator('#search').fill('Tahir');await expect(page.locator('#results tr').first()).toBeVisible();await athleteView(page,'bouts');await page.locator('#bouts-example').click();await expect(page.locator('#bouts-results tr').first()).toBeVisible();await page.locator('#nav-calendar').click();await expect(page.locator('#calendar-view')).toHaveAttribute('data-loaded','true');expect(initializationErrors).toEqual([]);}
 const keys=await page.evaluate(async()=>{const all=[];for(const name of await caches.keys())if(name.startsWith('paini-shell-'))for(const k of await (await caches.open(name)).keys())all.push(new URL(k.url).pathname);return all;});expect(keys.some(k=>/yllapito|painijat\.html|muutosjono|tietovarasto|ottelut-data\.js|\/data\.js$/.test(k))).toBe(false);
 await page.goto(server.address+'yllapito.html');await expect(page.locator('h1')).toHaveText('Verkkoyhteyttä ei ole');
 }finally{await server.stop();}
});
test('installation instructions fit the phone and clearing local data removes the offline app',async({page})=>{
 await installed(page);await page.locator('#pwa-install-options summary').click();await expect(page.locator('#pwa-install-options')).toContainText('Lisää Koti-valikkoon');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.goto('/tietosuoja.html');await page.locator('#clear-local').click();await expect(page.locator('#clear-status')).toContainText('poistettu');expect(await page.evaluate(()=>localStorage.getItem('paini-offline-manifest:'+new URL('.',location.href).pathname))).toBeNull();expect(await page.evaluate(async()=>await navigator.serviceWorker.getRegistrations().then(r=>r.length))).toBe(0);expect(await page.evaluate(async()=> (await caches.keys()).filter(n=>n.startsWith('paini-shell-')).length)).toBe(0);
});
