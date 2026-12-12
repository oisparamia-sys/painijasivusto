const {test,expect}=require('./_fixtures.cjs'),{athleteView,accountView}=require('./_navigation.cjs');
async function ready(page,url='/'){await page.goto(url);await page.waitForFunction(()=>window.PAINI_PAGE_STATE);}
test('women filter finds actual Aino Kuitunen WW placements while retaining the complete unfiltered history',async({page})=>{
 await ready(page);await athleteView(page,'results');await page.locator('#search').fill('Aino Kuitunen');await expect(page.locator('#results')).toHaveAttribute('aria-busy','false');
 const expected=await page.evaluate(()=>{const entries=window.PAINI_SHARED_DATA.competitions.flatMap(c=>c.rows.filter(r=>r.name==='Aino Kuitunen').map(r=>({row:r,style:window.PAINI_UTILS.resultStyle(c,r)})));return {all:entries.length,women:entries.filter(e=>e.style==='women').length,ww:entries.find(e=>e.style==='women'&&/\bWW\b/.test(e.row.category))?.row.resultId};});expect(expected.women).toBeGreaterThan(0);expect(expected.ww).toBeTruthy();await expect(page.locator('#count')).toHaveText(expected.all+' kilpailusijoitusta');
 await page.locator('#result-filters').evaluate(e=>e.open=true);await page.selectOption('#result-style','women');await expect(page.locator('#count')).toHaveText(expected.women+' kilpailusijoitusta');await expect(page.locator('#results tr[data-result-id="'+expected.ww+'"]')).toBeVisible();await page.selectOption('#result-style','');await expect(page.locator('#count')).toHaveText(expected.all+' kilpailusijoitusta');
});
for(const mode of ['complete','partial','stale'])test('published Kisat data checks '+mode+' data without hiding warnings or claiming a source update',async({page})=>{
 const partial=mode!=='complete';
 const key='d4b54d4aa963e6420c3080f2',feed=structuredClone(require('../../kisat-public.json'));
 feed.catalog.stale=false;const snapshot=feed.snapshots[key];expect(snapshot).toBeTruthy();snapshot.stale=mode==='stale';snapshot.issues=partial?['Testiaineistosta puuttuu vahvistettavia ottelutietoja']:[];
 // This is a declared partial/complete fixture. Never change the actual source
 // feed or production warning to make a source-age assertion pass.
 await page.route('**/kisat-public.json',r=>r.fulfill({json:feed}));
 let probes=0;await page.route('**/api/kisat*',r=>{probes++;return r.fulfill({status:404,body:''});});await ready(page,'/#nakyma=kisat&kisatila=upcoming&kisa='+key);await expect(page.locator('#kisat-profile-title')).toContainText('Helsinki');await expect(page.locator('#kisat-delivery')).toContainText('ei reaaliaikainen seuranta');await expect(page.locator('#kisat-delivery')).toContainText('tunnin välein');await expect(page.locator('#kisat-checked')).toContainText('Lähde tarkistettu');const sourceTime=(await page.locator('#kisat-checked').textContent()).split(' · ')[0];
 const warning=mode==='stale'?'Lähteen päivitys ei onnistunut. Näytetään viimeksi ladatut tiedot.':'Osa lähteen riveistä jäi tarkistettavaksi. Kaikkia otteluita ei voida vahvistaa.';
 if(partial)await expect(page.locator('#kisat-status')).toHaveText(warning);
 expect(await page.locator('#kisat-interval option').evaluateAll(es=>es.map(e=>e.value))).toEqual(['300','900']);await expect(page.locator('#kisat-refresh')).toBeEnabled();await page.locator('#kisat-refresh').click();
 if(partial){await expect(page.locator('#kisat-status')).toHaveText(warning);await expect(page.locator('#kisat-status')).not.toContainText('Lähteen tarkistusaika ei muuttunut');}
 else await expect(page.locator('#kisat-status')).toContainText('Lähteen tarkistusaika ei muuttunut');
 expect((await page.locator('#kisat-checked').textContent()).split(' · ')[0]).toBe(sourceTime);expect(probes).toBe(1);await expect(page.locator('#kisat-status')).not.toContainText('Kilpailutiedot päivitetty');
});
test('paused feedback service preserves the message and retries the same id only after the visitor asks',async({page})=>{
 const calls=[];let available=false,release;await page.route('**/rest/v1/rpc/paini_send_feedback',async route=>{calls.push(route.request().postDataJSON());if(!available)await new Promise(resolve=>release=resolve);await route.fulfill(available?{json:{accepted:true}}:{status:503,contentType:'text/html',body:'<!doctype html><title>Project is paused</title>'});});
 await ready(page);await accountView(page);await page.locator('#site-settings').evaluate(e=>e.open=true);await page.locator('#feedback-open').click();await page.locator('#feedback-message').fill('Kilpailun tulos puuttuu tästä näkymästä.');await page.locator('#feedback-send').click();await expect(page.locator('#feedback-send')).toBeDisabled();await page.locator('#feedback-send').dispatchEvent('click');await expect.poll(()=>calls.length).toBe(1);release();await expect(page.locator('#feedback-status')).toContainText('ei voitu vahvistaa');await expect(page.locator('#feedback-message')).toHaveValue('Kilpailun tulos puuttuu tästä näkymästä.');await expect(page.locator('#feedback-send')).toBeEnabled();
 available=true;await page.locator('#feedback-send').click();await expect(page.locator('#feedback-status')).toContainText('Palautteesi on lähetetty');expect(calls).toHaveLength(2);expect(calls[1]).toEqual(calls[0]);await expect(page.locator('#feedback-message')).toHaveValue('');
});
test('phone workflow remains usable with sixfold CPU slowdown and records real measured latency',async({page,browserName},info)=>{
 test.skip(browserName!=='chromium','CDP CPU throttling is Chromium-only; WebKit functionality has separate coverage.');test.setTimeout(120000);
 const session=await page.context().newCDPSession(page);await session.send('Emulation.setCPUThrottlingRate',{rate:6});const started=Date.now();await ready(page);const startupMs=Date.now()-started;await athleteView(page,'results');const searches=[];
 for(const query of ['Aino Kuitunen','Arvi Savolainen','Tahir']){const start=Date.now();await page.locator('#search').fill(query);await expect(page.locator('#results')).toHaveAttribute('aria-busy','false');await expect(page.locator('#results .name-button').first()).toBeVisible();searches.push({query,milliseconds:Date.now()-start});}
 await page.locator('#results .name-button').first().click();await expect(page.locator('#wrestler-view')).toBeVisible();await page.locator('#back-to-results').click();await expect(page.locator('#search')).toHaveValue('Tahir');await accountView(page);await expect(page.locator('#account-heading')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 const measured={cpuSlowdown:6,startupMs,searches};require('node:fs').writeFileSync(info.outputPath('older-phone.json'),JSON.stringify(measured,null,2));await session.send('Emulation.setCPUThrottlingRate',{rate:1});
});
