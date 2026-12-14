const {athleteView}=require('./_navigation.cjs');
const {test,expect}=require('./_fixtures.cjs');
test('a stalled local database startup retries its read-only request and renders the real database',async({page})=>{
 let calls=0,release;const held=new Promise(resolve=>release=resolve);
 await page.route('**/api/database',async route=>{calls++;if(calls===1){await held;return route.abort().catch(()=>{});}return route.continue();});
 try{await page.goto('/tietokanta.html');await expect(page.locator('#database-status')).toContainText('Vain luku.');await expect(page.locator('#database-rows tr')).toHaveCount(50);expect(calls).toBe(2);}
 finally{release();}
});
test('an unavailable local database uses the verified static dataset without an endless loading state',async({page})=>{
 let calls=0;await page.route('**/api/database',route=>{calls++;return route.abort('connectionrefused');});
 await page.goto('/tietokanta.html');await expect(page.locator('#database-status')).toContainText('Vain luku.');await expect(page.locator('#database-rows tr')).toHaveCount(50);expect(calls).toBe(2);
});
for(const mode of ['local','public'])test(`database ${mode} supports Unicode search, global sorting, paging and responsive records`,async({page})=>{
 if(mode==='public')await page.route('**/api/database*',route=>route.fulfill({status:404,body:'not local'}));
 await page.goto('/tietokanta.html');await expect(page.locator('#database-status')).toContainText('Vain luku.');
 await page.selectOption('#database-table','athlete_stats');await page.selectOption('#database-sort','competitions-desc');
 await expect(page.locator('#database-table-scroll')).toHaveAttribute('aria-busy','false');
 await expect(page.locator('#database-rows tr')).toHaveCount(50);
 const values=await page.locator('#database-rows td[data-label="Kilpailuja"]').allTextContents();expect(Number(values[0])).toBeGreaterThan(1);expect(values.map(Number)).toEqual(values.map(Number).sort((a,b)=>b-a));
 await page.selectOption('#database-sort','wins-desc');await expect(page.locator('#database-table-scroll')).toHaveAttribute('aria-busy','false');
 const wins=await page.locator('#database-rows td[data-label="Voittoja"]').allTextContents();expect(Number(wins[0])).toBeGreaterThan(0);expect(wins.map(Number)).toEqual(wins.map(Number).sort((a,b)=>b-a));
 await page.locator('#database-next').click();await expect(page.locator('#database-page')).toContainText('Sivu 2');
 await page.locator('#database-query').fill('ömer');await expect(page.locator('#database-page')).toContainText('Sivu 1');await expect(page.locator('#database-rows')).toContainText(/Ömer/i);
 await page.locator('#database-query').fill('ÖMER');await expect(page.locator('#database-table-scroll')).toHaveAttribute('aria-busy','false');await expect(page.locator('#database-rows')).toContainText(/Ömer/i);
 await page.selectOption('#database-table','placements');await page.locator('#database-query').fill('');await expect(page.locator('#database-rows tr')).toHaveCount(50);
 if(page.viewportSize().width<=700){
  await expect(page.locator('#database-right')).toBeHidden();await expect.poll(()=>page.locator('#database-table-scroll').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);expect(await page.locator('#database-rows td').evaluateAll(cells=>cells.every(c=>!!c.dataset.label))).toBe(true);
 }else{await expect(page.locator('#database-right')).toBeEnabled();await page.locator('#database-right').click();await expect.poll(()=>page.locator('#database-table-scroll').evaluate(el=>el.scrollLeft)).toBeGreaterThan(0);}
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.locator('#database-query').fill('no-such-row-981723987123');await expect(page.locator('#database-rows tr')).toHaveCount(0);await expect(page.locator('#database-prev')).toBeDisabled();await expect(page.locator('#database-next')).toBeDisabled();
});
test('random example changes the pair on every click and always shows a mutual bout',async({page})=>{
 await page.goto('/');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);await athleteView(page,'bouts');await expect(page.locator('#bouts-app')).toBeVisible();
 let previous;for(let n=0;n<5;n++){
  await page.locator('#bouts-example').click();await expect(page.locator('#bouts-results tr').first()).toBeVisible();
  const state=await page.evaluate(()=>window.PAINI_BOUTS.getState()),key=[state.a,state.b].sort().join('|');expect(state.a).not.toBe(state.b);expect(key).not.toBe(previous);expect(state.mode).toBe('pair');previous=key;
 }
});

test('archived PDF downloads as the verified original instead of unreadable text',async({page})=>{
 const zlib=require('node:zlib'),crypto=require('node:crypto'),raw=Buffer.from('%PDF-1.4\nverified source fixture\n%%EOF'),sha=crypto.createHash('sha256').update(raw).digest('hex');
 await page.route('**/tietovarasto/lahteet/'+sha+'.gz',route=>route.fulfill({status:200,contentType:'application/gzip',body:zlib.gzipSync(raw)}));
 await page.goto('/lahde.html?sha256='+sha);await expect(page.locator('#source-status')).toContainText('PDF-pöytäkirja');await expect(page.locator('#source-content')).toBeHidden();
 const pending=page.waitForEvent('download');await page.locator('#source-download').click();const download=await pending;expect(download.suggestedFilename()).toBe(sha+'.pdf');expect(require('node:fs').readFileSync(await download.path()).equals(raw)).toBe(true);
});

test('desktop database retains aligned columns and horizontal controls',async({page})=>{
 await page.setViewportSize({width:1280,height:900});await page.goto('/tietokanta.html');await expect(page.locator('#database-status')).toContainText('Vain luku.');await page.selectOption('#database-table','placements');await expect(page.locator('#database-rows tr')).toHaveCount(50);await expect(page.locator('#database-right')).toBeVisible();await expect(page.locator('#database-right')).toBeEnabled();await page.locator('#database-right').click();await expect.poll(()=>page.locator('#database-table-scroll').evaluate(el=>el.scrollLeft)).toBeGreaterThan(0);
 const aligned=await page.evaluate(()=>{const body=document.querySelector('#database-rows'),header=[...document.querySelectorAll('#database-columns th')],cells=[...body.querySelector('tr').cells];return getComputedStyle(body).display==='table-row-group'&&header.every((th,n)=>Math.abs(th.getBoundingClientRect().left-cells[n].getBoundingClientRect().left)<2)});expect(aligned).toBe(true);
});

for(const mode of ['local','public'])test(`calendar events share the read-only database in ${mode} mode`,async({page})=>{
 if(mode==='public')await page.route('**/api/database*',route=>route.fulfill({status:404,body:'not local'}));
 await page.goto('/tietokanta.html');await expect(page.locator('#database-status')).toContainText('Vain luku.');await page.selectOption('#database-table','calendar_events');await expect(page.locator('#database-rows tr')).toHaveCount(50);
 await page.locator('#database-query').fill('painiliitto-19186-0r');await expect(page.locator('#database-rows tr')).toHaveCount(1);await expect(page.locator('#database-rows')).toContainText('Arvo Haavisto');await expect(page.locator('#database-rows')).toContainText('2026-12-05');expect(await page.locator('#database-rows input,#database-rows textarea').count()).toBe(0);
});
