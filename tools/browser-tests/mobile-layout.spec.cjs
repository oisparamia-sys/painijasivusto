const {athleteView,clubsView,accountView}=require('./_navigation.cjs');
const {test,expect}=require('./_fixtures.cjs'),crypto=require('node:crypto');
async function ready(page){await page.goto('/');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);}
async function fits(page){
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await expect.poll(()=>page.evaluate(()=>[...document.querySelectorAll('table')].filter(t=>t.getBoundingClientRect().width>0).every(t=>t.classList.contains('responsive-table')))).toBe(true);
 const failures=await page.evaluate(()=>[...document.querySelectorAll('table')].filter(t=>t.getBoundingClientRect().width>0).flatMap(t=>{const box=t.closest('.table-wrap,.scroll')||t;return box.scrollWidth>box.clientWidth+1||t.scrollWidth>t.clientWidth+1?[t.getAttribute('aria-label')||t.caption?.textContent||t.id]:[]}));expect(failures).toEqual([]);
}
test('club records fit the phone and tabs keep competitions accessible above a paged searchable roster',async({page})=>{
 await ready(page);const club=await page.evaluate(()=>window.PAINI_METRICS.clubs(window.PAINI_SHARED_DATA).sort((a,b)=>new Set(b.entries.map(e=>e.result.athleteId)).size-new Set(a.entries.map(e=>e.result.athleteId)).size)[0].name);
 await clubsView(page);await page.locator('#club-search').fill(club);await page.locator('#club-search').press('Escape');await page.getByRole('heading',{name:club,exact:true}).locator('..').getByRole('button',{name:'Avaa seuran profiili'}).click();
 await expect(page.locator('#club-view')).toBeVisible();await expect(page.locator('#club-panel-overview')).toBeVisible();await fits(page);
 for(const language of ['fi','en','sv']){await page.evaluate(value=>window.PAINI_I18N.setLanguage(value),language);const clipped=await page.locator('.club-profile-tabs button').evaluateAll(buttons=>buttons.some(button=>{const s=getComputedStyle(button),context=document.createElement('canvas').getContext('2d');context.font=s.font;return context.measureText(button.textContent).width>button.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)+1}));expect(clipped).toBe(false);}await page.evaluate(()=>window.PAINI_I18N.setLanguage('fi'));

 const values=await page.locator('#club-year-rows tr').first().locator('th,td').allTextContents();expect(values).toHaveLength(6);expect(values.every(v=>v.trim())).toBe(true);
 const labels=await page.locator('#club-year-rows td').evaluateAll(cells=>cells.every(c=>!!c.dataset.label));expect(labels).toBe(true);
 await page.locator('#club-tab-competitions').click();await expect(page.locator('#club-competitions li').first()).toBeVisible();await expect(page.locator('#club-panel-athletes')).toBeHidden();
 await page.locator('#club-tab-athletes').click();await expect(page.locator('#club-athletes li')).toHaveCount(20);await page.locator('#club-athletes-more').click();await expect(page.locator('#club-athletes li')).toHaveCount(40);
 const name=await page.locator('#club-athletes button').first().textContent();await page.locator('#club-athlete-search').fill(name.slice(0,-1));await expect(page.locator('#club-athletes')).toContainText(name);await expect(page.locator('#club-athlete-search-suggestions')).toBeVisible();await fits(page);
 await page.locator('#club-athlete-search').press('Escape');await page.locator('#club-athletes button').first().click();await expect(page.locator('#wrestler-view')).toBeVisible();await page.goBack();await expect(page.locator('#club-view')).toBeVisible();await expect(page.locator('#club-tab-athletes')).toHaveAttribute('aria-selected','true');await expect(page.locator('#club-athlete-search')).toHaveValue(name.slice(0,-1));
});
test('profile and bout annual tables fit without sideways scrolling and the main bout search starts on screen',async({page})=>{
 await ready(page);await athleteView(page,'results');await page.locator('#search').fill('Helsinki');await page.locator('#search').press('Enter');await page.locator('#results .name-button').first().click();await page.evaluate(()=>window.PAINI_I18N.setLanguage('en'));
 const overflow=await page.locator('#wrestler-summary dt').evaluateAll(items=>items.some(e=>e.scrollWidth>e.clientWidth+1));expect(overflow).toBe(false);
 await page.locator('#profile-charts summary').first().click();await page.locator('#yearly-heading').locator('..').locator('details summary').click();await fits(page);
 await athleteView(page,'bouts');await expect(page.locator('#bouts-app')).toBeVisible();const input=await page.locator('#bout-search-a').boundingBox();expect(input.y+input.height).toBeLessThan(page.viewportSize().height-60);
 await page.locator('#bouts-example').click();await expect(page.locator('#bouts-results tr').first()).toBeVisible();await page.locator('#bouts-yearly details summary').click();await fits(page);
});
const event=(id,title,start,category,location='Kuortane')=>({id,title,start,end:start,category,location,tags:[],description:'Lisätiedot alkuperäisessä kutsussa.',sourceUrl:'https://www.painiliitto.fi/events/'+id+'/',links:[],status:'scheduled'});
async function calendar(page){
 await page.clock.setFixedTime(new Date('2026-11-29T12:00:00Z'));
 const data={version:1,updatedAt:'2026-11-28T12:00:00Z',coverage:{complete:true,start:'2026-01-01',end:'2027-12-31'},events:[event('past','Mennyt leiri','2026-11-02','camp'),event('boys','Poikien Kuortaneen leiri','2026-11-29','boys-camp'),event('women','Naispainin leiri','2026-11-30','women-camp'),event('youth','Nuorten leiri','2026-11-30','youth-camp'),event('sm','Rauman SM-kilpailut','2026-11-30','sm','Rauma'),event('dec','Joulukuun kilpailu','2026-12-04','competition','Helsinki'),event('nextcamp','Tuleva leiri','2026-12-10','camp')]},raw=JSON.stringify(data);
 await page.route('**/calendar-manifest.json',r=>r.fulfill({json:{version:1,file:'calendar-data.json',sha256:crypto.createHash('sha256').update(raw).digest('hex')}}));await page.route('**/calendar-data.json*',r=>r.fulfill({contentType:'application/json',body:raw}));
 await page.goto('/index.html#nakyma=calendar&kuukausi=2026-11');await expect(page.locator('#calendar-view')).toHaveAttribute('data-loaded','true');
}
async function filters(page){if(!await page.locator('#calendar-filter-panel').evaluate(e=>e.open))await page.locator('#calendar-filter-panel summary').click();}
test('calendar history closes an event, hidden filters stay visible and month selectors fit every design',async({page})=>{
 await calendar(page);await page.locator('#calendar-next').click();await page.locator('[data-event-id=dec]').click();await page.goBack();await expect(page.locator('#calendar-month')).toHaveValue('2026-11');await expect(page.locator('#calendar-event-dialog')).toBeHidden();
 await filters(page);await page.locator('#calendar-search').fill('Rauma');await page.locator('#calendar-search').press('Escape');await page.locator('#calendar-filter-panel summary').click();await page.locator('#calendar-next').click();await expect(page.locator('#calendar-empty')).toBeVisible();await expect(page.locator('#calendar-filter-count')).toContainText('1 rajaus');await expect(page.locator('#calendar-active-filters')).toContainText('Rauma');await page.locator('#calendar-clear-filters').click();await expect(page.locator('#calendar-search')).toHaveValue('');await expect(page.locator('#calendar-events li')).toHaveCount(2);
 for(const appearance of ['current','arena','clarity','copper']){await page.evaluate(value=>document.documentElement.dataset.appearance=value,appearance);const widths=await page.locator('#calendar-month').evaluate(e=>{const s=getComputedStyle(e),c=document.createElement('canvas').getContext('2d');c.font=s.font;return{available:e.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight),text:c.measureText(e.selectedOptions[0].textContent).width}});expect(widths.text).toBeLessThanOrEqual(widths.available);await fits(page);}
 await page.setViewportSize({width:1280,height:900});await page.locator('#calendar-search').fill('Rauma');await page.locator('#calendar-clear-filters').click();await expect(page.locator('#calendar-search')).toBeFocused();
});
test('calendar finds translated camp categories, all-camp groups, next events and actual source timestamps',async({page})=>{
 await calendar(page);await page.evaluate(()=>window.PAINI_I18N.setLanguage('en'));await filters(page);await page.locator('#calendar-search').fill('Camps');
 await expect(page.locator('#calendar-events li')).toHaveCount(3);
 await expect(page.locator('#calendar-events [data-event-id=past]')).toHaveCount(0);
 await page.locator('#calendar-search').press('Escape');
 await page.locator('#calendar-past').click();
 await expect(page.locator('#calendar-events li')).toHaveCount(4);await page.locator('#calendar-search').press('Escape');await page.locator('#calendar-search').fill('');await page.selectOption('#calendar-type','all-camps');await expect(page.locator('#calendar-events li')).toHaveCount(4);await page.selectOption('#calendar-type','camp');await expect(page.locator('#calendar-events li')).toHaveCount(1);await expect(page.locator('#calendar-type option:checked')).toHaveText('Other camps');await page.selectOption('#calendar-type','');
 await expect(page.locator('#calendar-freshness')).toContainText('28/11/2026');await expect(page.locator('#calendar-freshness')).toHaveAttribute('data-stale','false');await expect(page.locator('#calendar-home-next-title')).toHaveText('Poikien Kuortaneen leiri');
 await page.locator('#calendar-upcoming').click();await expect(page.locator('[data-event-id=boys]')).toBeFocused();await page.locator('[data-event-id=boys]').click();const center=await page.locator('#calendar-event-close').evaluate(e=>{const b=e.getBoundingClientRect(),r=document.createRange();r.selectNodeContents(e);const t=r.getBoundingClientRect();return {delta:Math.abs((t.top+t.bottom-b.top-b.bottom)/2),width:b.width,height:b.height}});expect(center.delta).toBeLessThan(7);expect(center.width).toBeGreaterThanOrEqual(44);expect(center.height).toBeGreaterThanOrEqual(44);await page.locator('#calendar-event-close').click();
 const sizes=await page.locator('.calendar-kind,.calendar-event-date small').evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().width>0).map(e=>parseFloat(getComputedStyle(e).fontSize)));expect(Math.min(...sizes)).toBeGreaterThanOrEqual(11);
 await page.clock.setFixedTime(new Date('2026-12-02T12:00:00Z'));await page.evaluate(()=>window.PAINI_CALENDAR.open());await expect(page.locator('#calendar-freshness')).toHaveAttribute('data-stale','true');await expect(page.locator('#calendar-freshness')).toContainText('over two days');
});
test('privacy uses the saved language and visual design and can change language without losing its content',async({page})=>{
 await page.addInitScript(()=>{localStorage.setItem('paini-language','en');localStorage.setItem('paini-appearance-v1','copper')});await page.goto('/tietosuoja.html');await expect(page.locator('html')).toHaveAttribute('lang','en');await expect(page.locator('html')).toHaveAttribute('data-appearance','copper');await expect(page.locator('h1')).toHaveText('Privacy and browser storage');await expect(page.locator('main')).toContainText('minors’ competition results');await page.locator('#site-settings summary').click();await page.selectOption('#language','sv');await expect(page.locator('h1')).toHaveText('Integritet och webbläsarlagring');await expect(page.locator('main')).toContainText('minderårigas tävlingsresultat');await expect(page.locator('.privacy-back')).toHaveAttribute('href','index.html');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('maintenance and identity tables expose all values without horizontal scrolling on phones',async({page})=>{
 await page.goto('/yllapito.html');await page.locator('#admin-panel-current-title > summary').click();await expect(page.locator('#dataset-rows tr').first()).toBeVisible();await fits(page);await expect(page.locator('#year-total-competitions')).toHaveAttribute('data-label','Kilpailuja');
 await page.goto('/painijat.html',{waitUntil:'domcontentloaded'});await expect(page.locator('#person-search')).toBeEnabled();await page.locator('#person-search').fill('Tahir');await page.locator('#person-cards button').first().click();await page.locator('#open-split').click();await expect(page.locator('#identity-rows tr').first()).toBeVisible();await fits(page);
});

test('home ordering uses compact named arrows and retains the selected order',async({page})=>{
 await ready(page);await accountView(page);await page.locator('#home-customize > summary').click();const controls=page.locator('#home-section-settings .home-move-button');await expect(controls).toHaveCount(6);
 const invalid=await controls.evaluateAll(buttons=>buttons.some(button=>{const r=button.getBoundingClientRect();return r.width<44||r.height<44||r.height>48||!button.getAttribute('aria-label')}));expect(invalid).toBe(false);
 const before=await page.locator('#home-section-settings input').evaluateAll(items=>items.map(e=>e.id));await page.locator('#home-move-latest-up').click();const after=await page.locator('#home-section-settings input').evaluateAll(items=>items.map(e=>e.id));expect(after).not.toEqual(before);await page.reload();await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);await accountView(page);await page.locator('#home-customize > summary').click();expect(await page.locator('#home-section-settings input').evaluateAll(items=>items.map(e=>e.id))).toEqual(after);await fits(page);
});

test('separate maintenance, source and comparison pages also fit long content on phones',async({page})=>{
 await page.route('**/index.html?ilme=*',route=>route.fulfill({contentType:'text/html',body:'<p>Ulkoasun esikatselun paikka</p>'}));
 for(const path of ['/automaattihaku.html','/kilpailut.html','/lahde.html','/ulkoasuvertailu.html']){
  await page.goto(path,{waitUntil:'domcontentloaded'});
  if(path==='/automaattihaku.html')await page.evaluate(()=>{const list=document.querySelector('#errors'),li=document.createElement('li');li.textContent='https://turniereklassisch.ringerdb.de/VT/2026/FI/Helsingin_syyskauden_kansainvalinen_painiturnaus/tulokset.html';list.append(li);list.closest('details').open=true});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
