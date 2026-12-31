const {calendarWithEvents}=require('./_navigation.cjs');
const {test,expect}=require('./_fixtures.cjs');
const {accountView,clubsView,athleteView}=require('./_navigation.cjs');
async function ready(page){await page.goto('/');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE&&!!window.PAINI_HOME?.summary?.());}
test('account replaces only Clubs, keeps saved favourites and old club links, and returns from wrestlers',async({page})=>{
 await ready(page);expect(await page.locator('.view-nav>button').evaluateAll(es=>es.map(e=>e.id))).toEqual(['nav-home','nav-athlete','nav-kisat','nav-calendar','nav-account']);await expect(page.locator('#home-view')).not.toContainText('Tallennetun aineiston kattavuus');
 await athleteView(page,'results');await page.locator('#search').fill('Helsinki');await page.locator('#search').press('Enter');await page.locator('#results .name-button').first().click();await page.locator('#favorite-athlete').click();const saved=await page.evaluate(()=>localStorage.getItem('paini-home-v1'));await accountView(page);await expect(page.locator('#account-heading')).toHaveText('Vierailija');await expect(page.locator('#account-athlete-count')).toHaveText('1');await page.locator('[data-account-section="account-favorites"]').first().click();await page.locator('#home-selected-favorites button').first().click();await expect(page.locator('#wrestler-view')).toBeVisible();await page.locator('#back-to-results').click();await expect(page.locator('#account-view')).toBeVisible();
 await clubsView(page);await page.locator('#club-list button').first().click();await page.locator('#favorite-club').click();const clubLink=page.url();await accountView(page);await expect(page.locator('#account-club-count')).toHaveText('1');await page.locator('#account-backup').evaluate(e=>e.open=true);await page.locator('#favorites-file').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});await expect(page.locator('#personal-status')).toContainText('ei kelpaa');expect(JSON.parse(await page.evaluate(()=>localStorage.getItem('paini-home-v1'))).athletes).toEqual(JSON.parse(saved).athletes);await page.goto(clubLink);await expect(page.locator('#club-view')).toBeVisible();await accountView(page);await expect(page.locator('#recent-views a').first()).toHaveAttribute('href',new URL(clubLink).hash);
});
test('account settings reuse original controls and calendar interests survive reload',async({page})=>{
 await ready(page);await calendarWithEvents(page);await page.locator('#calendar-events [data-event-id]').first().click();const title=await page.locator('#calendar-event-title').textContent();await page.locator('#calendar-event-dialog [data-save-interest]').click();await page.locator('#calendar-event-close').click();await accountView(page);await page.locator('#account-interests').evaluate(e=>e.open=true);await expect(page.locator('#account-interest-list')).toContainText(title);await page.reload();await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);await expect(page.locator('#account-view')).toBeVisible();await page.locator('#account-interests').evaluate(e=>e.open=true);await expect(page.locator('#account-interest-list')).toContainText(title);
 await page.locator('[data-account-section="account-preferences"]').click();await expect(page.locator('#account-view #appearance')).toBeVisible();await expect(page.locator('#pwa-check-updates')).toBeVisible();await expect(page.locator('#stats-consent')).toBeVisible();expect(await page.locator('#appearance').count()).toBe(1);await page.locator('#nav-home').click();await page.locator('#site-settings').evaluate(e=>e.open=true);await expect(page.locator('header #appearance')).toBeVisible();
});
for(const width of [320,390,768,1280])test('account fits '+width+'px in every appearance and all languages',async({page})=>{
 await page.setViewportSize({width,height:900});await ready(page);await accountView(page);
 for(const appearance of ['current','arena','clarity','copper','champions']){await page.locator('#site-settings').evaluate(e=>e.open=true);await page.selectOption('#appearance',appearance);for(const [lang,name,label]of [['fi','Vierailija','Profiili'],['en','Guest','Profile'],['sv','Gäst','Profil']]){await page.locator('#site-settings').evaluate(e=>e.open=true);await page.selectOption('#language',lang);await expect(page.locator('#account-heading')).toHaveText(name);if(width===390&&lang==='fi'&&test.info().project.name==='small-chromium')await page.screenshot({path:test.info().outputPath('account-'+appearance+'.png'),fullPage:true});await expect(page.locator('#nav-account .nav-mobile-label')).toHaveText(label);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}}
});
test('account browser Back restores its scroll and links need no login',async({page})=>{
 await ready(page);await accountView(page);await page.locator('#account-favorites').evaluate(e=>e.open=true);await page.locator('#account-backup').evaluate(e=>e.open=true);await page.locator('#account-about').evaluate(e=>e.open=true);await page.evaluate(()=>scrollTo(0,400));const y=await page.evaluate(()=>scrollY);await clubsView(page);await page.goBack();await expect(page.locator('#account-view')).toBeVisible();await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(y-30);
});
test('clubs open directly from result rows and athlete profiles without losing the return view',async({page})=>{
 await ready(page);await athleteView(page,'results');await page.locator('#search').fill('Tahir');await page.locator('#search').press('Enter');await page.locator('#search').press('Escape');await expect(page.locator('#results')).toHaveAttribute('aria-busy','false');await expect(page.locator('#results .name-button').first()).toContainText('Tahir');const link=page.locator('#results .club-link').first(),name=await link.textContent();await link.click();await expect(page.locator('#club-title')).toHaveText(name);await page.goBack();await expect(page.locator('#search-view')).toBeVisible();await expect(page.locator('#search')).toHaveValue('Tahir');await page.locator('#results .name-button').first().click();await page.locator('#profile-information').evaluate(e=>e.open=true);await page.locator('#wrestler-club .club-link').first().click();await expect(page.locator('#club-view')).toBeVisible();await page.goBack();await expect(page.locator('#wrestler-view')).toBeVisible();
});
test('previously saved unavailable favourites remain counted and removable',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('paini-home-v1',JSON.stringify({version:1,athletes:[{id:'painija-999999',label:'Vanha suosikki'}],clubs:[{id:'poistunut seura',label:'Aiempi seura'}]})));await ready(page);await accountView(page);await page.locator('#account-favorites').evaluate(e=>e.open=true);await expect(page.locator('#account-athlete-count')).toHaveText('1');await expect(page.locator('#home-selected-favorites button').filter({hasText:'Vanha suosikki'})).toBeDisabled();await page.locator('#home-selected-favorites button[aria-label="Poista suosikeista: Vanha suosikki"]').click();await expect(page.locator('#account-athlete-count')).toHaveText('0');await expect(page.locator('#account-club-count')).toHaveText('1');expect((await page.evaluate(()=>window.PAINI_HOME.exportFavorites())).clubs[0].id).toBe('poistunut seura');
});

test('public navigation keeps favourites and notifications on Home without the account view',async({page})=>{
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.route('https://public.example.test/**',async route=>{
  const url=new URL(route.request().url());
  const response=await route.fetch({url:'http://127.0.0.1:8875'+url.pathname+url.search});
  await route.fulfill({response});
 });
 await page.goto('https://public.example.test/#nakyma=account');
 await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);
 await expect(page.locator('#nav-account,#account-view')).toHaveCount(0);
 await expect(page.locator('#home-view')).toBeVisible();
 await expect(page.locator('.view-nav>button')).toHaveCount(4);
 await expect(page.locator('#home-notifications summary')).toBeVisible();
 await page.locator('#home-customize summary').first().click();
 await expect(page.locator('#home-selected-favorites')).toBeVisible();
 await page.locator('#nav-calendar').click();
 await expect(page.locator('#calendar-view')).toBeVisible();
 expect(errors).toEqual([]);
});
