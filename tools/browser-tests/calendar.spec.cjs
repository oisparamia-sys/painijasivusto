const {test,expect}=require('./_fixtures.cjs'),crypto=require('node:crypto');
const event=(id,title,start,end,category,links=[])=>({id,title,start,end,category,location:'Rauma',tags:['U17'],description:'Tapahtuman tiedot julkaistaan virallisessa kutsussa.',sourceUrl:'https://www.painiliitto.fi/events/'+id+'/',links,status:'scheduled'});
const fixture={version:1,updatedAt:'2026-11-28T12:00:00Z',source:'https://www.painiliitto.fi/tapahtumia/',coverage:{complete:true,start:'2026-01-01',end:'2027-12-31'},events:[event('sm','Rauman SM-kilpailut','2026-11-28','2026-11-29','sm',[{label:'Kilpailukutsu',href:'https://www.painiliitto.fi/kutsu.pdf'}]),event('camp','Poikien painileiri','2026-11-30','2026-12-04','boys-camp',[{label:'Leirikutsu',href:'https://www.painiliitto.fi/leiri.pdf'}]),event('women','Naisten kilpailut','2026-12-12','2026-12-12','women-competition'),{...event('cancelled','Peruttu talvileiri','2026-12-30','2027-01-02','camp'),status:'cancelled'}]};
// Keep the full November/December fixture available regardless of the run date.
test.beforeEach(async({page})=>{
 await page.clock.setFixedTime(new Date('2026-11-01T10:00:00Z'));
});
async function source(page){
 let payload=structuredClone(fixture),broken=false;
 await page.route('**/calendar-manifest.json',route=>{const raw=JSON.stringify(payload);return route.fulfill({contentType:'application/json',body:JSON.stringify({version:1,file:'calendar-data.json',sha256:broken?'0'.repeat(64):crypto.createHash('sha256').update(raw).digest('hex')})});});
 await page.route('**/calendar-data.json*',route=>route.fulfill({contentType:'application/json',body:JSON.stringify(payload)}));
 return {corrupt(){broken=true;payload.events[0].title='Unverified replacement';}};
}
async function ready(page,month='2026-11'){await source(page);await page.goto('/index.html#nakyma=calendar&kuukausi='+month);await expect(page.locator('#calendar-view')).toBeVisible();await expect(page.locator('#calendar-view')).toHaveAttribute('data-loaded','true');}
async function filters(page){if(!await page.locator('#calendar-filter-panel').evaluate(el=>el.open))await page.locator('#calendar-filter-panel summary').click();}
async function fits(page){expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
test('calendar works before full result data loads and keeps its month when startup completes',async({page})=>{
 let release;const blocked=new Promise(resolve=>release=resolve);await page.route('**/tulokset/competitions-*.json*',async route=>{await blocked;await route.continue();});
 await ready(page);await expect(page.locator('#calendar-events > li')).toHaveCount(2);expect(await page.evaluate(()=>!!window.PAINI_PAGE_STATE)).toBe(false);
 await page.locator('#calendar-events button').first().click();await expect(page.locator('#calendar-event-dialog')).toBeVisible();await page.locator('#calendar-event-close').click();await page.locator('#calendar-next').click();
 release();await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);await expect(page.locator('#calendar-view')).toBeVisible();await expect(page.locator('#calendar-month')).toHaveValue('2026-12');await expect(page.locator('#calendar-events > li')).toHaveCount(3);await fits(page);
});
test('each page is one month and continuing events cross month/year boundaries without duplicates',async({page})=>{
 await ready(page);await expect(page.locator('#calendar-events button[data-event-id=camp]')).toHaveCount(1);await page.locator('#calendar-next').click();await expect(page.locator('#calendar-events > li')).toHaveCount(3);await expect(page.locator('#calendar-events button[data-event-id=camp]')).toHaveCount(1);await page.locator('#calendar-next').click();await expect(page.locator('#calendar-month')).toHaveValue('2027-01');await expect(page.locator('#calendar-events > li')).toHaveCount(1);await expect(page.locator('#calendar-events')).toContainText('Peruttu');await page.goBack();await expect(page.locator('#calendar-month')).toHaveValue('2026-12');await page.reload();await expect(page.locator('#calendar-month')).toHaveValue('2026-12');await fits(page);
});
test('event details open the official invitation and return keyboard focus to the event',async({page,context})=>{
 await context.route('https://www.painiliitto.fi/**',route=>route.fulfill({contentType:'text/html',body:'<p>Official invitation test</p>'}));await ready(page);const button=page.locator('#calendar-events button[data-event-id=sm]');await button.click();await expect(page.locator('#calendar-event-title')).toHaveText('Rauman SM-kilpailut');await expect(page.locator('#calendar-event-links a')).toHaveAttribute('href','https://www.painiliitto.fi/kutsu.pdf');
 const pending=context.waitForEvent('page');await page.locator('#calendar-event-links a').click();const invitation=await pending;await invitation.waitForLoadState();expect(invitation.url()).toBe('https://www.painiliitto.fi/kutsu.pdf');await invitation.close();await page.locator('#calendar-event-close').press('Escape');await expect(page.locator('#calendar-event-dialog')).not.toBeVisible();await expect(button).toBeFocused();
});
test('calendar fuzzy suggestions, dates and type filters work together',async({page})=>{
 await ready(page);await filters(page);await page.locator('#calendar-search').fill('raumna');await expect(page.locator('#calendar-search-suggestions')).toBeVisible();await expect(page.locator('#calendar-events > li')).toHaveCount(2);await page.locator('#calendar-search').press('Escape');await page.locator('#calendar-search').fill('28.11');await expect(page.locator('#calendar-events > li')).toHaveCount(1);await page.locator('#calendar-search').press('Escape');await page.locator('#calendar-search').fill('');await page.selectOption('#calendar-type','boys-camp');await expect(page.locator('#calendar-events > li')).toHaveCount(1);await page.locator('#calendar-next').click();await expect(page.locator('#calendar-events > li')).toHaveCount(1);await page.selectOption('#calendar-type','');await page.locator('#calendar-search').fill('no-such-place-991');await expect(page.locator('#calendar-empty')).toBeVisible();await fits(page);
});
test('a verified cached calendar stays available when a later source request fails',async({page})=>{
 await ready(page);await page.waitForFunction(async()=>{const c=await caches.open('paini-calendar-v1');return !!await c.match(new URL('calendar-manifest',location.href).href);});await page.route('**/calendar-manifest.json',route=>route.abort());await page.reload();await expect(page.locator('#calendar-events > li')).toHaveCount(2);await expect(page.locator('#calendar-status')).toContainText('Aiemmin ladattu kalenteri');await page.locator('#calendar-next').click();await expect(page.locator('#calendar-events > li')).toHaveCount(3);
});
test('an unverified update cannot replace the accepted calendar or its filters',async({page})=>{
 const control=await source(page);await page.goto('/index.html#nakyma=calendar&kuukausi=2026-11');await expect(page.locator('#calendar-view')).toHaveAttribute('data-loaded','true');await filters(page);await page.locator('#calendar-search').fill('Rauman');await page.locator('#calendar-search').press('Escape');await page.locator('#calendar-search').blur();control.corrupt();await page.evaluate(()=>window.PAINI_CALENDAR.refresh());await expect(page.locator('#calendar-search')).toHaveValue('Rauman');await expect(page.locator('#calendar-events')).toContainText('Rauman SM-kilpailut');await expect(page.locator('#calendar-events')).not.toContainText('Unverified replacement');await expect(page.locator('#calendar-retry')).toBeVisible();
});
for(const slug of ['nykyinen','sinikulta','kuulas','kupari']){
 test('calendar and event details fit the '+slug+' design',async({page})=>{
  await source(page);
  await page.goto('/index.html?ilme='+slug+'#nakyma=calendar&kuukausi=2026-11');
  // Startup can render the calendar again. Early interaction is covered separately.
  await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);
  const view=page.locator('#calendar-view'),dialog=page.locator('#calendar-event-dialog');
  await expect(view).toBeVisible();
  await expect(view).toHaveAttribute('data-loaded','true');
  await fits(page);
  await page.locator('#calendar-events button[data-event-id="sm"]').click();
  await expect(dialog).toBeVisible();
  await expect(page.locator('#calendar-event-title')).toHaveText('Rauman SM-kilpailut');
  expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  await page.locator('#calendar-event-close').click();
  await expect(dialog).toBeHidden();
  await page.waitForURL(url=>!url.hash.includes('kalenteritapahtuma'));
 });
}
test('language and full data refresh preserve the calendar view and selected month',async({page})=>{
 await ready(page,'2026-12');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);await page.locator('#site-settings summary').click();await page.selectOption('#language','en');await page.locator('#site-settings summary').click();await expect(page.locator('#nav-calendar .nav-mobile-label')).toHaveText('Calendar');await expect(page.locator('#calendar-month-title')).toContainText('December');await filters(page);await page.selectOption('#calendar-type','boys-camp');
 expect(await page.evaluate(async()=>{const api=window.PAINI_PAGE_STATE,state=api.capture();api.update(api.snapshot());await api.restore(state);return !document.querySelector('#calendar-view').hidden&&document.querySelector('#calendar-month').value==='2026-12'&&document.querySelector('#calendar-type').value==='boys-camp';})).toBe(true);await fits(page);
});

test('the next-event shortcut respects a date query across a camp month boundary',async({page})=>{
 let release;const blocked=new Promise(resolve=>release=resolve);await page.route('**/tulokset/competitions-*.json*',async route=>{await blocked;await route.continue();});
 try{await page.clock.setFixedTime(new Date('2026-11-29T12:00:00Z'));await ready(page);await filters(page);await page.locator('#calendar-search').fill('3.12');await page.locator('#calendar-search').blur();await expect(page.locator('#calendar-empty')).toBeVisible();await page.locator('#calendar-upcoming').click();await expect(page.locator('#calendar-month')).toHaveValue('2026-12');const target=page.locator('#calendar-events button[data-event-id=camp]');await expect(target).toBeFocused();await expect(page.locator('#calendar-events > li')).toHaveCount(1);expect(await page.evaluate(()=>!!window.PAINI_PAGE_STATE)).toBe(false);release();await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);await expect(target).toBeFocused();await page.evaluate(()=>window.PAINI_CALENDAR.open());await expect(target).toBeFocused();}finally{release();}
});

test('January regional championship Cup stays visible in both filters in every language',async({page})=>{
 await page.goto('/index.html#nakyma=calendar&kuukausi=2027-01');await expect(page.locator('#calendar-view')).toHaveAttribute('data-loaded','true');await page.waitForFunction(()=>!!window.PAINI_I18N);await filters(page);
 const target=page.locator('#calendar-events button[data-event-id="painiliitto-19570-0r"]');
 for(const language of ['fi','en','sv']){
  await page.evaluate(value=>window.PAINI_I18N.setLanguage(value),language);
  for(const category of ['all-competitions','regional','cup','']){
   await page.selectOption('#calendar-type',category);await expect(target).toHaveCount(1);await expect(target).toContainText('Mannin Matsit');await fits(page);
  }
  await page.selectOption('#calendar-type','regional');await target.click();await expect(page.locator('#calendar-event-title')).toContainText('Mannin Matsit');await page.locator('#calendar-event-close').click();
 }
 await page.reload();await expect(page.locator('#calendar-type')).toHaveValue('regional');await expect(target).toHaveCount(1);await fits(page);
});

test('a delayed close event cannot close or erase a newly reopened shared event',async({page})=>{
 await ready(page);await page.locator('#calendar-events button[data-event-id=sm]').click();await expect(page.locator('#calendar-event-dialog')).toBeVisible();
 await page.evaluate(()=>{const dialog=document.getElementById('calendar-event-dialog');dialog.close();location.hash='nakyma=calendar&kuukausi=2026-11&kalenteritapahtuma=sm';window.dispatchEvent(new HashChangeEvent('hashchange'));});
 await expect(page.locator('#calendar-event-dialog')).toBeVisible();await page.waitForTimeout(100);await expect(page.locator('#calendar-event-dialog')).toBeVisible();await expect(page).toHaveURL(/kalenteritapahtuma=sm/);
 await page.locator('#calendar-event-close').click();await expect(page.locator('#calendar-event-dialog')).toBeHidden();await expect(page).not.toHaveURL(/kalenteritapahtuma=sm/);
});

test('touch tablets keep navigation at the bottom and settings closed',async({page})=>{
 await page.setViewportSize({width:820,height:1180});
 await page.route('https://public.example.test/**',async route=>{
  const url=new URL(route.request().url());
  const response=await route.fetch({url:'http://127.0.0.1:8875'+url.pathname+url.search});
  await route.fulfill({response});
 });
 await page.goto('https://public.example.test/');
 await expect(page.locator('.view-nav>button')).toHaveCount(4);
 for(const [width,height] of [[820,1180],[1180,820],[1366,1024]]){
  await page.setViewportSize({width,height});
  await expect(page.locator('.view-nav')).toHaveCSS('position','fixed');
  await expect(page.locator('#site-settings')).toHaveJSProperty('open',false);
  await page.locator('#site-settings summary').first().click();
  await expect(page.locator('#site-settings .header-preferences')).toBeVisible();
  await page.locator('#site-settings summary').first().click();
  await page.locator('#nav-calendar').click();
  await expect(page.locator('#calendar-view')).toBeVisible();
  await page.locator('#nav-home').click();
 }
});
test('current month keeps ongoing events and offers ended ones separately',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-12-03T10:00:00Z'));
 await ready(page,'2026-12');
 await expect(page.locator('#calendar-events [data-event-id=camp]')).toBeVisible();
 await page.clock.setFixedTime(new Date('2026-12-05T10:00:00Z'));
 await page.locator('#calendar-today').click();
 await expect(page.locator('#calendar-events [data-event-id=camp]')).toHaveCount(0);
 await expect(page.locator('#calendar-events [data-event-id=women]')).toBeVisible();
 await page.locator('#calendar-past').click();
 await expect(page.locator('#calendar-events [data-event-id=camp]')).toBeVisible();
 await page.locator('#calendar-prev').click();
 await expect(page.locator('#calendar-events [data-event-id=sm]')).toBeVisible();
});

test('calendar suggestions respect hidden past events',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-12-05T10:00:00Z'));
 await ready(page,'2026-12');await filters(page);
 const search=page.locator('#calendar-search'),options=page.locator('#calendar-search-suggestions');
 await search.fill('Rauma');
 await expect(options).toContainText('Naisten kilpailut');
 await expect(options).not.toContainText('Poikien painileiri',{timeout:1500});
 await search.press('Escape');
 await expect(options).toBeHidden();
 await page.locator('#calendar-past').press('Enter');
 await expect(page.locator('#calendar-events [data-event-id=camp]')).toBeVisible({timeout:3000});
 await search.fill('raumna');
 await expect(options).toContainText('Poikien painileiri',{timeout:2500});
});
test('calendar refreshes ended events on resume after midnight in Finland',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-12-04T21:59:00Z'));
 await ready(page,'2026-12');
 const camp=page.locator('#calendar-events [data-event-id=camp]');
 await expect(camp).toBeVisible();
 await filters(page);await page.locator('#calendar-search').focus();
 await page.route('**/calendar-manifest.json',route=>route.abort());
 await page.clock.setFixedTime(new Date('2026-12-04T22:01:00Z'));
 await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
 await expect(camp).toHaveCount(0,{timeout:1500});
 await expect(page.locator('#calendar-past')).toBeVisible();
});
test('calendar back to the current month resets past-event visibility',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-12-05T10:00:00Z'));
 await ready(page,'2026-12');
 await page.click('#calendar-prev');
 await page.click('#calendar-next');
 await page.click('#calendar-past');
 const camp=page.locator('#calendar-events [data-event-id=camp]');
 await expect(camp).toBeVisible();
 await page.goBack();
 await expect(page.locator('#calendar-month')).toHaveValue('2026-11');
 await page.goBack();
 await expect(page.locator('#calendar-month')).toHaveValue('2026-12');
 await expect(camp).toHaveCount(0,{timeout:1500});
});
