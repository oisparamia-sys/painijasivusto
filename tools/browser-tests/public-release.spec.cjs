const {calendarWithEvents}=require('./_navigation.cjs');
const {test,expect}=require('./_fixtures.cjs');
const {athleteView}=require('./_navigation.cjs');
test('public navigation retains working searches and profiles without instructional disclosures',async({page})=>{
 await page.goto('/');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);
 await expect(page.locator('.view-nav>button').first()).toHaveAttribute('id','nav-home');await expect(page.locator('#nav-kisat')).toBeVisible();await expect(page.locator('.private-preview-note,script[src*="private-preview"]')).toHaveCount(0);
 await expect(page.locator('#result-help,#bouts-help,.calendar-footnote')).toHaveCount(0);
 await athleteView(page,'results');await page.locator('#search').fill('Tahir');await page.locator('#search').press('Enter');await expect(page.locator('#results .name-button').first()).toBeVisible();await page.locator('#search').press('Escape');await page.locator('#search').press('Enter');await page.locator('#results .name-button').first().click();await expect(page.locator('#wrestler-view')).toBeVisible();
 await expect(page.getByText('Avaa painijan tulosnäkymä napsauttamalla hänen nimeään.',{exact:false})).toHaveCount(0);
 await athleteView(page,'bouts');await expect(page.locator('#bouts-app')).toBeVisible();await page.locator('#bouts-example').click();await expect(page.locator('#bouts-results tr').first()).toBeVisible();
 await calendarWithEvents(page);await expect(page.locator('#calendar-events')).toBeVisible();await expect(page.getByText('Klikkaa tapahtumaa avataksesi lisätiedot',{exact:true})).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
