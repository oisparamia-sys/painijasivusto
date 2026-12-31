const {calendarWithEvents}=require('./_navigation.cjs');
const {athleteView}=require('./_navigation.cjs');
const {test,expect}=require('./_fixtures.cjs');
const {useSmallAdminData}=require('./_admin-fixtures.cjs');
test('CSP blocks inline scripts and local administration sends real frame restrictions',async({page,request})=>{
 await page.goto('/');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);
 await page.evaluate(()=>{const script=document.createElement('script');script.textContent='window.UNTRUSTED_INLINE_RAN=true';document.head.append(script);});expect(await page.evaluate(()=>window.UNTRUSTED_INLINE_RAN)).toBeUndefined();
 const response=await request.get('/yllapito.html');expect(response.headers()['x-frame-options']).toBe('DENY');expect(response.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
 await calendarWithEvents(page);await expect(page.locator('#calendar-view')).toHaveAttribute('data-loaded','true');await page.locator('#calendar-events button').first().click();await expect(page.locator('#calendar-event-dialog')).toBeVisible();
});
test('a bad athlete link error disappears when leaving that view',async({page})=>{
 await page.goto('/');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);await page.evaluate(()=>location.hash='painija=painija-999999999');await expect(page.locator('#status')).toHaveAttribute('data-reason','profile-link');
 await page.locator('#nav-home').click();await expect(page.locator('#status')).toBeHidden();await athleteView(page,'bouts');await expect(page.locator('#status')).toBeHidden();
});
test('feedback logout revokes the server session and clears the UI even on network failure',async({page})=>{
 await useSmallAdminData(page);
 let revoke=0,fail=false;
 await page.route('https://wufqfkrcbduahtibktdi.supabase.co/**',route=>{
  const req=route.request(),url=req.url();if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'authorization,apikey,content-type','access-control-allow-methods':'POST'}});
  if(url.includes('/auth/v1/token'))return route.fulfill({json:{access_token:'test-session',expires_in:3600},headers:{'access-control-allow-origin':'*'}});
  if(url.includes('/auth/v1/logout?scope=local')){revoke++;expect(req.headers().authorization).toBe('Bearer test-session');if(fail)return route.abort();return route.fulfill({status:204,headers:{'access-control-allow-origin':'*'}});}
  return route.fulfill({json:[],headers:{'access-control-allow-origin':'*'}});
 });
 await page.goto('/yllapito.html');await page.locator('#admin-panel-palautteet > summary').click();await expect(page.locator('#feedback-login')).toBeVisible();
 async function login(){await page.locator('#feedback-email').fill('test@example.test');await page.locator('#feedback-password').fill('not-a-real-password');await page.locator('#feedback-login-submit').click();await expect(page.locator('#feedback-inbox')).toBeVisible();}
 await login();await page.locator('#feedback-logout').click();await expect(page.locator('#feedback-inbox')).toBeHidden();await expect.poll(()=>revoke).toBe(1);
 fail=true;await login();await page.locator('#feedback-logout').click();await expect(page.locator('#feedback-inbox')).toBeHidden();await expect(page.locator('#feedback-admin-status')).toContainText('palvelimen uloskirjautumista ei voitu vahvistaa');
});

test('coverage filtering retains a competition whose only issue is an identity conflict',async({page})=>{
 const snapshot={updatedAt:'fixture',competitions:[{title:'Tunnistusristiriita',details:'Helsinki, 1.1.2026',source:'https://turniereklassisch.ringerdb.de/VT/2026/FI/Test/indexFIN.htm'}]},item={matches:1,points:1,methods:1,excluded:0,notes:[],scanned:true,identityConflicts:1,checkedAt:'2026-11-29T00:00:00Z'},coverage={version:1,resultsVersion:'fixture',checkedAt:'2026-11-29T00:00:00Z',competitions:{[snapshot.competitions[0].source]:item}};
 await page.route('**/coverage-test.html',r=>r.fulfill({contentType:'text/html',body:'<main id="coverage-admin"><input id="coverage-query"><select id="coverage-year"><option value="">Kaikki</option></select><input id="coverage-missing-only" type="checkbox" checked><p id="coverage-admin-status"></p><table><tbody id="coverage-admin-rows"></tbody></table></main><script src="coverage-admin.js"></script>'}));
 await page.route('**/kattavuus.json*',r=>r.fulfill({json:coverage}));await page.addInitScript(value=>window.PAINI_SHARED_DATA=value,snapshot);await page.goto('/coverage-test.html');await expect(page.locator('#coverage-admin-rows tr')).toHaveCount(1);await expect(page.locator('#coverage-admin-rows td').nth(5)).toHaveText('1');
 item.identityConflicts=0;await page.evaluate(()=>window.dispatchEvent(new Event('paini-data-ready')));await expect(page.locator('#coverage-admin-rows tr')).toHaveCount(0);await page.locator('#coverage-missing-only').uncheck();await expect(page.locator('#coverage-admin-rows tr')).toHaveCount(1);
});
