const {test,expect}=require('./_fixtures.cjs');
const {athleteView}=require('./_navigation.cjs');
test('hyphen and numbered source aliases produce one canonical suggestion and open the same profile',async({page})=>{
 await page.goto('/');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);
 // This is an alias-deduplication contract, independent of newly imported
 // near-spelling names (for example Olivers Isokorpi). Keep those separate.
 await page.evaluate(()=>{const data=structuredClone(window.PAINI_SHARED_DATA);data.competitions=data.competitions.map(c=>({...c,rows:c.rows.filter(r=>r.athleteId==='painija-000067')})).filter(c=>c.rows.length);window.PAINI_SEARCH_ASSIST.update(data);});
 for(const query of ['oliver isokorpi','oliver iso-korpi','oliver isokorpi1']){
  await page.locator('#home-search').fill(query);const options=page.locator('#home-search-suggestions button');await expect(options).toHaveCount(1);await expect(options).toHaveText(['Oliver Isokorpi']);
 }
 await page.locator('#home-search-suggestions button').click();await page.locator('#home-search-form button[type=submit]').click();await page.locator('#search').press('Escape');await page.locator('#results .name-button').filter({hasText:/^Oliver Isokorpi$/}).first().click();await expect(page.locator('#wrestler-title')).toHaveText('Oliver Isokorpi');expect(new URLSearchParams(new URL(page.url()).hash.slice(1)).get('painija')).toBe('painija-000067');
});
test('year-filtered omitted-bout notice counts only omitted bouts from that year',async({page})=>{
 await page.goto('/');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);await athleteView(page,'bouts');await expect(page.locator('#bouts-app')).toBeVisible();
 const year=await page.evaluate(async()=>{
  const api=window.PAINI_BOUTS,b=structuredClone(api.snapshot()),rows=new Map(window.PAINI_SHARED_DATA.competitions.flatMap(c=>c.rows.map(r=>[r.resultId,{...r,year:c.details.match(/20\d{2}/)?.[0]}]))),groups=new Map();
  for(const p of b.participants){const r=rows.get(p.resultId);if(!r?.year)continue;if(!groups.has(r.athleteId))groups.set(r.athleteId,new Map());groups.get(r.athleteId).set(r.year,p);}
  const [id,entries]=[...groups].find(([id,es])=>es.size>1&&b.matches.some(m=>rows.get(m.red)?.athleteId===id));const list=[...entries];b.excluded=list.slice(0,2).map(([year,p])=>({competition:p.competition,people:[p.resultId]}));
  api.reset(b);await api.init(window.PAINI_SHARED_DATA,window.PainiRegistry);api.restore({a:id,year:list[0][0],mode:'single'});return list[0][0];
 });
 await expect(page.locator('#bouts-year')).toHaveValue(year);await expect(page.locator('#bouts-omitted')).toContainText('pois 1 ottelua');
});

test('browser Back closes profile feedback without losing its draft or focusing a hidden profile button',async({page})=>{
 await page.goto('/');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);await athleteView(page,'results');await page.locator('#search').fill('Helsinki');await page.locator('#search').press('Enter');await page.locator('#results .name-button').first().click();await page.locator('#profile-information').evaluate(e=>e.open=true);await page.locator('#wrestler-report-error').click();await page.locator('#feedback-message').fill('Tallennettu keskeneräinen palaute');
 await page.goBack();await expect(page.locator('#feedback-dialog')).toBeHidden();await expect(page.locator('#search-view')).toBeVisible();await page.goForward();await expect(page.locator('#wrestler-view')).toBeVisible();await expect(page.locator('#feedback-dialog')).toBeHidden();await page.locator('#profile-information').evaluate(e=>e.open=true);await page.locator('#wrestler-report-error').click();await expect(page.locator('#feedback-message')).toHaveValue('Tallennettu keskeneräinen palaute');await page.locator('#feedback-close').click();await expect(page.locator('#feedback-dialog')).toBeHidden();
});
test('bout-name normalization joins both hyphenated name parts and retains searching each given-name part',async({page})=>{
 await page.goto('/');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);await athleteView(page,'bouts');await expect(page.locator('#bouts-app')).toBeVisible();
 for(const query of ['Oliver Iso-Korpi','Oliver Isokorpi']){await page.locator('#bout-search-a').fill(query);await expect(page.locator('#bout-options-a')).toContainText('Oliver Isokorpi');}
});

test('current-data suggestions retain distinct similar names while exact aliases lead to the canonical wrestler',async({page})=>{
 await page.goto('/');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);
 const hasNearName=await page.evaluate(()=>window.PAINI_SHARED_DATA.athleteRegistry.athletes.some(p=>!p.mergedInto&&p.name==='Olivers Isokorpi'));
 for(const query of ['Oliver Isokorpi','Oliver Iso-Korpi','Oliver Isokorpi1']){await page.locator('#home-search').fill(query);const options=page.locator('#home-search-suggestions button');await expect(options.filter({hasText:/^Oliver Isokorpi$/})).toHaveCount(1);if(hasNearName&&query==='Oliver Isokorpi')await expect(options.filter({hasText:/^Olivers Isokorpi$/})).toHaveCount(1);await options.filter({hasText:/^Oliver Isokorpi$/}).click();await expect(page.locator('#home-search')).toHaveValue('Oliver Isokorpi');}
 await page.locator('#home-search-form button[type=submit]').click();await page.locator('#search').press('Escape');await page.locator('#results .name-button').filter({hasText:/^Oliver Isokorpi$/}).first().click();expect(new URLSearchParams(new URL(page.url()).hash.slice(1)).get('painija')).toBe('painija-000067');
});
