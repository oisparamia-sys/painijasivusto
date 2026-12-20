const {test,expect}=require('./_fixtures.cjs');
// Regression for an entire confirmed event rejected solely because HTML used
// country parentheses. Counts follow approved data, not a frozen result total.
test('newly imported standings agree with Kisat and retain wrestler profile links',async({page})=>{
 const feed=require('../../kisat-public.json'),events=feed.catalog.competitions.filter(e=>/FT\/2026\/FI\/261205_Ilmajoki\//.test(e.resultSource||''));expect(events).toHaveLength(1);const event=events[0],snapshot=feed.snapshots[event.id];expect(event.hasResults).toBe(true);expect(snapshot.placements.length).toBeGreaterThan(0);expect(snapshot.matches.length).toBeGreaterThan(0);
 await page.route('**/api/kisat*',r=>r.fulfill({status:404,body:'Pages feed'}));await page.goto('/#nakyma=kisat&kisa='+event.id+'&kisavalilehti=results');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);await expect(page.locator('#kisat-profile-title')).toHaveText(event.title);
 const count=await page.evaluate(()=>window.PAINI_SHARED_DATA.competitions.find(c=>/FT\/2026\/FI\/261205_Ilmajoki\//.test(c.source||'')).rows.length);expect(count).toBe(snapshot.placements.length);await expect(page.locator('#kisat-detail .kisat-person')).toHaveCount(Math.min(50,count));
 if(count>50){await page.locator('#kisat-detail').getByRole('button',{name:'Näytä lisää',exact:true}).click();await expect(page.locator('#kisat-detail .kisat-person')).toHaveCount(Math.min(100,count));}
 const link=page.locator('#kisat-detail .kisat-person a').first();await expect(link).toHaveAttribute('href',/#painija=/);await link.click();await expect(page).toHaveURL(/#painija=/);await page.goBack();await expect(page.locator('#kisat-view')).toBeVisible();await expect(page.locator('#kisat-profile-title')).toHaveText(event.title);
 await page.locator('#kisat-panels').getByRole('button',{name:'Ottelulistat',exact:true}).click();await expect(page.locator('#kisat-count')).toHaveText(snapshot.matches.length+' ottelua');await expect(page.locator('#kisat-match-scope')).toContainText('Vain historiatietoihin hyväksytyt ottelut.');
 await page.locator('#kisat-filters').evaluate(e=>e.open=true);
 expect(snapshot.matches.every(m=>Number.isSafeInteger(m.number))).toBe(true);
 for(const number of [87,8]){
  const expected=snapshot.matches.find(m=>m.number===number);expect(expected).toBeTruthy();
  await page.locator('#kisat-query').fill(String(number));await page.locator('#kisat-query').press('Escape');
  const bout=page.locator('.kisat-bout[data-number="'+number+'"]');await expect(bout).toHaveCount(1);await expect(bout).toContainText(expected.red.name);await expect(bout).toContainText(expected.blue.name);
  if(number===87){await expect(bout).toContainText('Ketonen');await expect(bout).toContainText('Sarkkinen');}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 }
 await page.locator('#kisat-clear').click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
