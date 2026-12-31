const {test,expect}=require('./_fixtures.cjs');
test.use({timezoneId:'America/New_York'});
test('2027 in public searches and calendar at Finnish New Year',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-12-31T22:01:00Z'));
 await page.goto('/');
 await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);
 for(const id of ['home-year','result-year','club-year','club-list-year','favorite-year','bouts-year']){
  const values=await page.locator('#'+id+' option').evaluateAll(options=>options.map(o=>o.value));
  expect(values.filter(v=>v==='2027')).toHaveLength(1);
  expect(values).toContain('2026');expect(values).toContain('2020');
 }
 for(const [language,label] of [['fi','SUOMALAINEN PAINI'],['en','FINNISH WRESTLING'],['sv','FINLÄNDSK BROTTNING']]){
  await page.selectOption('#language',language,{force:true});
  await expect(page.locator('.home-eyebrow').first()).toHaveText(label+' · 2020–2027');
 }
 await page.click('#home-filters summary');
 await page.selectOption('#home-year','2027');
 await page.click('#home-search-form button[type=submit]');
 await expect(page.locator('#result-year')).toHaveValue('2027');
 const dates=await page.locator('#results tr td:nth-child(7)').allTextContents();
 if(dates.length)expect(dates.every(date=>date.includes('2027'))).toBe(true);
 else await expect(page.locator('#empty')).toBeVisible();
 await page.click('#nav-calendar');
 await expect(page.locator('#calendar-month')).toHaveValue('2027-01');
});
test('local administration uses the Finnish year boundary',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-12-31T22:01:00Z'));
 for(const [path,id] of [['automaattihaku','year'],['yllapito','coverage-year']]){
  await page.goto('/'+path+'.html');
  await expect(page.locator('#'+id+' option').nth(1)).toHaveText('2027');
  await expect(page.locator('#'+id+' option').last()).toHaveText('2020');
 }
});
