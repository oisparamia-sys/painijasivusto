const {clubsView,accountView}=require('./_navigation.cjs');
const {test,expect}=require('./_fixtures.cjs'),fs=require('node:fs'),path=require('node:path'),{releases}=require('./_pwa-releases.cjs'),{athleteView}=require('./_navigation.cjs');
test.use({serviceWorkers:'allow',actionTimeout:30000});
async function ready(page,address){await page.goto(address);await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE||document.querySelector('#status')?.dataset.kind==='error',null,{timeout:30000});await expect(page.locator('#status')).not.toHaveAttribute('data-kind','error');await page.waitForFunction(async()=>{await navigator.serviceWorker.ready;return !!navigator.serviceWorker.controller;});await page.waitForFunction(()=>window.PAINI_OFFLINE_CACHE?.state==='ready');}
async function detect(page,trigger='manual'){await page.bringToFront();await page.waitForFunction(()=>!document.hidden&&document.hasFocus());if(trigger==='legacy')await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});else if(trigger==='manual'){await page.locator('#site-settings').evaluate(e=>e.open=true);await page.locator('#pwa-check-updates').click();}else await page.evaluate(event=>{(event==='visibilitychange'?document:window).dispatchEvent(new Event(event));},trigger);await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting);if(trigger==='legacy'){await page.locator('#pwa-update-now').click();return;}await expect(page.locator('#pwa-update')).toBeVisible();await expect(page.locator('#pwa-settings-apply')).toBeHidden();}
async function version(page,name){await expect(page.locator('meta[name=test-release]')).toHaveAttribute('content',name);await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);}
async function attachPwaState(testInfo,pages){
 const states=await Promise.all(pages.map(async page=>{
  if(page.isClosed())return {closed:true};let timer;
  try{return await Promise.race([page.evaluate(async()=>{
   const describe=worker=>worker?{state:worker.state,script:new URL(worker.scriptURL).pathname}:null;
   return {updateTrace:window.__painiUpdateTrace||[],release:document.querySelector('meta[name=test-release]')?.content,appVersion:document.getElementById('pwa-current-version')?.textContent,status:document.getElementById('pwa-settings-status')?.textContent,visibility:document.visibilityState,controller:describe(navigator.serviceWorker.controller),offline:window.PAINI_OFFLINE_CACHE?.state,workers:(await navigator.serviceWorker.getRegistrations()).map(r=>({active:describe(r.active),waiting:describe(r.waiting),installing:describe(r.installing)}))};
  }),new Promise(resolve=>{timer=setTimeout(()=>resolve({diagnosticTimeout:true}),2000);})]);}
  catch(error){return {diagnosticError:error.name};}finally{clearTimeout(timer);}
 }));
 try{const file=testInfo.outputPath('pwa-update-state.json');fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify(states,null,2));await testInfo.attach('pwa-update-state',{path:file,contentType:'application/json'});}catch{}
}
test.afterEach(async({context},testInfo)=>{if(testInfo.status!==testInfo.expectedStatus&&context.pages().length)await attachPwaState(testInfo,context.pages());});
for(const count of [1,2,5])test('atomic update with '+count+' open tabs preserves each view without closing windows',async({context})=>{
 test.setTimeout(180000);const server=await releases(),pages=[];try{
 for(let i=0;i<count;i++){const page=await context.newPage();pages.push(page);await ready(page,server.address);await athleteView(page,'results');await page.locator('#search').fill(i%2?'Helsinki':'Paini');await page.selectOption('#result-year','2026',{force:true});await expect(page.locator('#results')).toHaveAttribute('aria-busy','false');await page.locator('#search').press('Escape');await page.locator('#search').blur();await expect(page.locator('#search-suggestions')).toBeHidden();if(count===5&&i===4){await clubsView(page);await page.locator('#club-search').fill('Kuopion');await page.locator('#club-list button').first().click();await page.selectOption('#club-year','2026');await page.selectOption('#club-style','freestyle');}await page.evaluate(()=>scrollTo(0,600));}
 const next=server.publish('B');await pages[0].bringToFront();await detect(pages[0],count===1?'focus':count===2?'visibilitychange':'online');const before=await Promise.all(pages.map(p=>p.evaluate(()=>({search:document.getElementById('search').value,year:document.getElementById('result-year').value,club:!document.getElementById('club-view').hidden,clubTitle:document.getElementById('club-title').textContent,scroll:scrollY}))));
 for(const[i,page]of pages.entries()){await version(page,'B');if(before[i].club){await expect(page.locator('#club-view')).toBeVisible();await expect(page.locator('#club-title')).toHaveText(before[i].clubTitle);await expect(page.locator('#club-year')).toHaveValue('2026');await expect(page.locator('#club-style')).toHaveValue('freestyle');}else await expect(page.locator('#search-view')).toBeVisible();await expect(page.locator('#search')).toHaveValue(before[i].search);await expect(page.locator('#result-year')).toHaveValue(before[i].year);await expect(page.locator('#pwa-current-version')).toHaveText(next.slice(0,12));await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(before[i].scroll-20);}
 }finally{await server.close();}
});
test('Automatic consecutive releases retain draft, month and favorites, then work offline',async({browser},testInfo)=>{
 test.setTimeout(180000);const context=await browser.newContext({serviceWorkers:'allow',viewport:{width:1366,height:900},isMobile:false}),server=await releases(),page=await context.newPage(),other=await context.newPage(),sent=[];await context.exposeBinding('__painiRecordFeedback',(_source,body)=>sent.push(body));await context.addInitScript(()=>{window.__painiUpdateTrace=[];navigator.serviceWorker.addEventListener('message',e=>{if(/^PAINI_/.test(e.data?.type||''))window.__painiUpdateTrace.push({type:e.data.type,version:e.data.version,time:Date.now()});});const post=ServiceWorker.prototype.postMessage;ServiceWorker.prototype.postMessage=function(message,...args){if(message?.type==='PAINI_ACTIVATE_UPDATE')window.__painiUpdateTrace.push({type:'sent-activation',state:this.state,time:Date.now()});return post.call(this,message,...args);};const original=window.fetch;window.fetch=async(input,init)=>{const url=new URL(typeof input==='string'?input:input.url,location.href);if(url.hostname.endsWith('.supabase.co')&&url.pathname==='/rest/v1/rpc/paini_send_feedback'){const text=init?.body||await input.clone().text();await window.__painiRecordFeedback(JSON.parse(text));return new Response(JSON.stringify({message:'simulated unavailable'}),{status:503,headers:{'content-type':'application/json'}});}return original(input,init);};});try{
 await ready(page,server.address);await ready(other,server.address);await other.locator('#nav-calendar').click();await expect(other.locator('#calendar-view')).toHaveAttribute('data-loaded','true');await other.locator('#calendar-prev').click();const month=await other.locator('#calendar-month').inputValue();
 await athleteView(page,'results');await page.locator('#search').fill('Tahir');await page.locator('#search').press('Enter');await page.locator('#results .name-button').first().click();await page.locator('#favorite-athlete').click();const favorite=await page.evaluate(()=>localStorage.getItem('paini-home-v1')),athlete=await page.locator('#wrestler-title').innerText();await page.locator('#site-settings').evaluate(e=>e.open=true);await page.selectOption('#theme','dark');
 const noticeReceipt=await page.evaluate(()=>{const value=JSON.stringify({version:1,items:[{id:'closed-notice',fingerprint:'a'.repeat(64)}]});localStorage.setItem('paini-notice-dismissals-v1',value);return value;});
 await page.evaluate(label=>window.PAINI_OPEN_FEEDBACK({label,url:location.href},document.getElementById('feedback-open')),athlete);await page.locator('#feedback-message').fill('Luonnos B');await page.locator('#feedback-send').click();await expect.poll(()=>sent.length).toBe(1);await expect(page.locator('#feedback-status')).toContainText('ei voitu vahvistaa');await other.bringToFront();
 server.publish('B');await detect(other,'focus');

 await version(page,'B');await version(other,'B');await expect(page.locator('#feedback-dialog')).toBeVisible();await expect(page.locator('#feedback-message')).toHaveValue('Luonnos B');await expect(page.locator('#wrestler-title')).toHaveText(athlete);await expect(page.locator('#feedback-context')).toContainText(athlete);expect(await page.evaluate(()=>window.PAINI_FEEDBACK_DRAFT.capture().pending.p_id)).toBe(sent[0].p_id);expect(sent.length).toBe(1);await page.locator('#feedback-send').click();await expect.poll(()=>sent.length).toBe(2);expect(sent[1].p_id).toBe(sent[0].p_id);expect(sent[1].p_message).toBe(sent[0].p_message);await expect(other.locator('#calendar-month')).toHaveValue(month);expect(await page.evaluate(()=>localStorage.getItem('paini-notice-dismissals-v1'))).toBe(noticeReceipt);expect(await page.evaluate(()=>localStorage.getItem('paini-home-v1'))).toBe(favorite);await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await page.locator('#feedback-close').click();
 server.publish('C');await detect(page);await version(page,'C');await version(other,'C');await page.waitForFunction(()=>window.PAINI_OFFLINE_CACHE?.state==='ready');await other.waitForFunction(()=>window.PAINI_OFFLINE_CACHE?.state==='ready');await server.stop();await page.reload();await version(page,'C');await athleteView(page,'bouts');await page.locator('#bouts-example').click();await expect(page.locator('#bouts-results tr').first()).toBeVisible();await other.reload();await version(other,'C');await expect(other.locator('#calendar-month')).toHaveValue(month);
 }catch(error){await attachPwaState(testInfo,context.pages());throw error;}finally{await context.close();await server.close();}
});
for(const failure of ['hash','disconnect'])test('failed '+failure+' update preserves the working release and offline data',async({page})=>{
 test.setTimeout(180000);const server=await releases();try{await ready(page,server.address);await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();window.installFailed=false;const observe=()=>{const worker=r.installing;if(!worker)return;const changed=()=>{if(worker.state==='redundant')window.installFailed=true;};worker.addEventListener('statechange',changed);changed();};r.addEventListener('updatefound',observe);observe();});server.publish('B');if(failure==='hash')fs.appendFileSync(path.join(server.root,'script.js'),'\n// corrupt after hashing');else fs.writeFileSync(path.join(server.root,'.pwa-test-disconnect'),'script.js');
 await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});await page.waitForFunction(()=>window.installFailed===true);expect(await page.evaluate(()=>window.installFailed)).toBe(true);await version(page,'A');await expect(page.locator('#pwa-update')).toBeHidden();await server.stop();await page.reload();await version(page,'A');await athleteView(page,'results');await page.locator('#search').fill('Tahir');await page.locator('#search').press('Enter');await expect(page.locator('#results tr').first()).toBeVisible();
 }finally{await server.close();}
});
test('the first migration updates legacy tabs without closing them and retains saved preferences',async({context})=>{
 test.setTimeout(180000);const server=await releases({legacy:true}),pages=[await context.newPage(),await context.newPage()];try{for(const p of pages)await ready(p,server.address);await athleteView(pages[1],'results');await pages[1].locator('#search').fill('Tahir');await pages[1].locator('#search').press('Enter');await expect.poll(()=>pages[1].url()).toContain('Tahir');await pages[1].locator('#site-settings').evaluate(e=>e.open=true);await pages[1].selectOption('#theme','dark');server.publish('B');await detect(pages[0],'legacy');for(const p of pages)await version(p,'B');for(const p of pages)await expect(p.locator('html')).toHaveAttribute('data-theme','dark');}catch(error){const states=await Promise.all(pages.map(page=>page.evaluate(async()=>{const registration=await navigator.serviceWorker.getRegistration();return {release:document.querySelector('meta[name=test-release]')?.content,visible:!document.hidden,focused:document.hasFocus(),buttonDisabled:document.getElementById('pwa-update-now')?.disabled,status:document.getElementById('pwa-update-status')?.textContent,workers:{installing:registration?.installing?.state,waiting:registration?.waiting?.state,active:registration?.active?.state,controller:navigator.serviceWorker.controller?.state}};}).catch(e=>({error:e.message}))));await test.info().attach('legacy-migration-state',{body:Buffer.from(JSON.stringify(states,null,2)),contentType:'application/json'});throw error;}finally{await server.close();}
});
test('standalone PWA mode updates without requiring the installed window to close',async({context})=>{
 test.setTimeout(150000);await context.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true,configurable:true}));const server=await releases(),page=await context.newPage();try{await ready(page,server.address);await expect(page.locator('#pwa-install-status')).toContainText('Sovellus on avattu kotinäytöstä');await accountView(page);await page.locator('#home-customize').evaluate(e=>e.open=true);await page.locator('#home-section-settings input[type=checkbox]').first().uncheck();const home=await page.evaluate(()=>localStorage.getItem('paini-home-v1'));await page.locator('#site-settings').evaluate(e=>e.open=true);await page.selectOption('#appearance','copper');await page.locator('#site-settings').evaluate(e=>e.open=true);await page.selectOption('#language','en');await athleteView(page,'results');await page.locator('#search').fill('Paini');server.publish('B');await detect(page,'online');
 for(let i=0;i<5;i++){
  await page.waitForTimeout(650);
  await page.locator('#search').press('End');
  await version(page,'A');
 }
 await version(page,'B');await expect(page.locator('#search')).toHaveValue('Paini');await expect(page.locator('#pwa-settings-status')).toHaveText('You are using the latest version');await expect(page.locator('html')).toHaveAttribute('lang','en');await expect(page.locator('html')).toHaveAttribute('data-appearance','copper');expect(await page.evaluate(()=>localStorage.getItem('paini-home-v1'))).toBe(home);}finally{await server.close();}
});

test('lost activation requests recover, stay bounded and retain the working offline release',async({context})=>{
 test.setTimeout(180000);await context.addInitScript(()=>{const original=ServiceWorker.prototype.postMessage;window.__painiLostActivation=0;ServiceWorker.prototype.postMessage=function(message,...args){if(message?.type==='PAINI_ACTIVATE_UPDATE'&&!window.__painiLostActivation){window.__painiLostActivation++;return;}return original.call(this,message,...args);};});const server=await releases(),pages=[await context.newPage(),await context.newPage()];try{for(const page of pages)await ready(page,server.address);server.publish('B');await detect(pages[0]);for(const page of pages)await version(page,'B');for(const page of pages)await expect(page.locator('#home-view')).toBeVisible();
  for(const tab of pages)await tab.evaluate(()=>{const original=ServiceWorker.prototype.postMessage;window.__painiBlockedActivations=0;ServiceWorker.prototype.postMessage=function(message,...args){if(message?.type==='PAINI_ACTIVATE_UPDATE'){window.__painiBlockedActivations++;return;}return original.call(this,message,...args);};});server.publish('C');await detect(pages[0]);await expect(pages[0].locator('#pwa-settings-status')).toContainText('Päivitys ei valmistunut');const blocked=await pages[0].evaluate(()=>window.__painiBlockedActivations);expect(blocked).toBeGreaterThan(0);expect(blocked).toBeLessThanOrEqual(3);await expect(pages[0].locator('#pwa-settings-apply')).toBeEnabled();await version(pages[0],'B');await pages[0].waitForFunction(()=>window.PAINI_OFFLINE_CACHE?.state==='ready');await server.stop();await pages[0].reload();await version(pages[0],'B');await expect(pages[0].locator('#home-view')).toBeVisible();
 }finally{await server.close();}
});
test('app icon can recover after shell eviction and a release change without losing local settings',async({browser})=>{
 const server=await releases(),context=await browser.newContext({serviceWorkers:'allow',viewport:{width:390,height:844}});
 try{
  const page=await context.newPage();
  await ready(page,server.address+'index.html');
  await page.evaluate(async()=>{
    localStorage.setItem('test-kept','yes');
    for(const key of await caches.keys())if(key.startsWith('paini-shell-'))await caches.delete(key);
  });
  server.publish('B');
  await page.reload();
  // A standalone window must recover without a toolbar or manual action.
  await version(page,'B');
  expect(await page.evaluate(()=>localStorage.getItem('test-kept'))).toBe('yes');
 }finally{await context.close();await server.close();}
});
test('standalone retry repairs a missing bootstrap after a broken response',async({page})=>{
 const server=await releases();
 try{
  await ready(page,server.address+'index.html');
  await page.evaluate(async()=>{
   localStorage.setItem('test-kept','yes');
   for(const name of await caches.keys())if(name.startsWith('paini-shell-'))await (await caches.open(name)).delete(new URL('pwa.js',location.href));
  });
  const script=path.join(server.root,'pwa.js'),original=fs.readFileSync(script);
  fs.writeFileSync(script,'incomplete');
  await page.reload();
  await expect(page.locator('#recover')).toBeEnabled();
  fs.writeFileSync(script,original);
  await page.locator('#recover').click();
  await version(page,'A');
  expect(await page.evaluate(()=>localStorage.getItem('test-kept'))).toBe('yes');
  await server.stop();await page.reload();await version(page,'A');
 }finally{await server.close();}
});
test('connection return retries an interrupted cold launch without a second installation',async({page})=>{
 const server=await releases();
 try{
  await ready(page,server.address+'index.html');
  await page.evaluate(async()=>{
   localStorage.setItem('test-kept','yes');
   for(const name of await caches.keys())if(name.startsWith('paini-shell-'))await caches.delete(name);
  });
  const fault=path.join(server.root,'.pwa-test-disconnect');
  fs.writeFileSync(fault,'index.html');
  await page.reload();
  await expect(page.locator('#recover')).toBeEnabled();
  fs.unlinkSync(fault);
  await page.evaluate(()=>window.dispatchEvent(new Event('online')));
  await version(page,'A');
  expect(await page.evaluate(()=>localStorage.getItem('test-kept'))).toBe('yes');
 }finally{await server.close();}
});

test('update card stays fixed through scrolling and automatic reload until dismissed',async({page})=>{
 const server=await releases();
 try{
  await ready(page,server.address);
  await page.evaluate(()=>document.body.style.minHeight='300vh');
  server.publish('B');await detect(page,'online');
  const card=page.locator('#pwa-update');
  const before=await card.boundingBox();
  await page.evaluate(()=>scrollTo(0,500));
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(0);
  await expect(card).toBeInViewport({ratio:0.99});
  expect(Math.abs((await card.boundingBox()).y-before.y)).toBeLessThan(2);
  await version(page,'B');
  await expect(card).toContainText('Sivusto on päivitetty.');
  await page.reload();await expect(card).toBeVisible();
  await page.locator('#pwa-update-close').click();await expect(card).toBeHidden();
  await page.reload();await version(page,'B');await expect(card).toBeHidden();
  server.publish('C');await detect(page,'focus');
  await page.locator('#pwa-update-later').click();await expect(card).toBeHidden();
  await page.waitForTimeout(3000);await version(page,'B');
  await page.locator('#site-settings').evaluate(e=>e.open=true);
  await page.locator('#pwa-check-updates').click();await version(page,'C');
 }finally{await server.close();}
});
