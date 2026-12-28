const {test,expect}=require('./_fixtures.cjs');
test('Private metrics, chart, quota boundaries and logout',async({page})=>{
 await require('./_admin-fixtures.cjs').useSmallAdminData(page);
 const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Helsinki'});
 let calls=0;
 await page.route('https://wufqfkrcbduahtibktdi.supabase.co/**',route=>{
  const req=route.request(),url=req.url();
  const headers={'access-control-allow-origin':'*','access-control-allow-headers':'authorization,apikey,content-type','access-control-allow-methods':'POST'};
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
  let json=[];
  if(url.includes('/auth/v1/token'))json={access_token:'test-session',expires_in:3600};
  if(url.endsWith('paini_view_stats'))json=[{view:'home',day:today,views:20,devices:{desktop:15,phone:5}},{view:'clubs',day:today,views:8}];
  if(url.endsWith('paini_admin_usage')){
   expect(req.headers().authorization).toBe('Bearer test-session');
   calls++;
   json=['database','workers','actions','gmail'].map((key,i)=>({key,limit:100,used:[69,70,89,90][i],at:new Date().toISOString()}));
  }
  return route.fulfill({headers,json});
 });
 await page.goto('/yllapito.html');
 await page.locator('#admin-panel-palautteet > summary').click();
 await expect(page.locator('#metrics')).toBeHidden();
 await page.locator('#feedback-email').fill('test@example.test');
 await page.locator('#feedback-password').fill('test-only');
 await page.locator('#feedback-login-submit').click();
 await page.getByText('Kävijätilastot',{exact:true}).click();
 await expect(page.locator('#mx-day')).toHaveText('20');
 await expect(page.locator('#mx-devices strong').first()).toHaveText('Tietokoneet');
 for(const width of [320,768,1280]){
  await page.setViewportSize({width,height:844});
  for(const n of [1,7,30,90]){
   await page.locator('#mx-range button').nth([1,7,30,90].indexOf(n)).click();
   await page.locator('#mx-chart svg').press('ArrowLeft');
   if(n>1)await expect(page.locator('#mx-value')).toContainText('Ei tietoa');
   await page.locator('#mx-chart circle').last().evaluate(el=>el.ownerSVGElement.dispatchEvent(new PointerEvent('pointerdown',{clientX:el.ownerSVGElement.getBoundingClientRect().right-22})));
   await expect(page.locator('#mx-value')).toContainText('20 käyntiä');
  }
  expect(await page.locator('#metrics').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 }
 await page.getByText('Palveluiden käyttökiintiöt',{exact:true}).click();
 await expect(page.locator('#mx-usage b')).toHaveCount(4);
 expect(await page.locator('#mx-usage b').evaluateAll(nodes=>nodes.map(el=>el.style.color))).toEqual(['var(--green)','var(--amber)','var(--amber)','var(--red)']);
 await page.locator('#mx-refresh').click();
 await expect.poll(()=>calls).toBe(2);
 await page.locator('#feedback-logout').click();
 await expect(page.locator('#metrics')).toBeHidden();
 await expect(page.locator('#analytics-admin-rows')).toBeEmpty();
});
