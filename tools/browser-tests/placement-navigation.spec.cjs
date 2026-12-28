const {test,expect}=require('./_fixtures.cjs');
const {athleteView}=require('./_navigation.cjs');
for(const width of [320,820,1280])test('P2 '+width+'px: placements wait for submit, bottom tabs restore scroll and clear removes results',async({page})=>{
 await page.setViewportSize({width,height:760});
 await page.goto('/');
 await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);
 await athleteView(page,'results');
 const input=page.locator('#search'), rows=page.locator('#results tr');
 await expect(rows).toHaveCount(0);
 await input.fill('Helsinki');
 await expect(page.locator('#search-suggestions')).toBeVisible();
 await expect(rows).toHaveCount(0);
 await input.press('Escape');
 await page.locator('#run-search').click();
 await expect(rows.first()).toBeVisible();
 for(const appearance of ['current','arena','clarity','copper','champions']){
  await page.locator('#site-settings').evaluate(e=>e.open=true);
  await page.selectOption('#appearance',appearance);
  for(const [lang,label] of [['fi','Hae'],['en','Search'],['sv','Sök']]){
   await page.evaluate(lang=>window.PAINI_I18N.setLanguage(lang),lang);
   await expect(page.locator('#run-search')).toHaveText(label,{timeout:2500});
   const position=await page.evaluate(()=>{
    scrollTo({top:1100,behavior:'instant'});
    const nav=document.querySelector('.view-nav'),r=nav.getBoundingClientRect();
    return {bottom:Math.round(innerHeight-r.bottom),scrolled:scrollY>500,buttons:[...nav.querySelectorAll('button')].every(b=>{
     const rect=b.getBoundingClientRect();
     return b.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
    })};
   });
   expect(position,appearance+' '+lang+' '+width).toEqual({bottom:0,scrolled:true,buttons:true});
  }
 }
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>{scrollTo({top:1100,behavior:'instant'});resolve();}))));
 const before=await page.evaluate(()=>scrollY);
 for(const id of ['nav-athlete','nav-bouts','nav-athlete','nav-results']){
  if(id!=='nav-athlete'){
   const menu=await page.locator('#athlete-navigation-dialog').boundingBox();
   const nav=await page.locator('.view-nav').boundingBox();
   expect(menu.y).toBeGreaterThanOrEqual(0);
   expect(menu.y+menu.height).toBeLessThanOrEqual(nav.y);
  }
  const box=await page.locator('#'+id).boundingBox();
  await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
 }
 await expect(input).toHaveValue('Helsinki');
 await expect(input).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>scrollY),{timeout:3000}).toBeGreaterThan(before-5);
 await input.scrollIntoViewIfNeeded();
 await input.fill('');
 await expect(rows).toHaveCount(0);
 await input.fill('Tahir');
 await page.locator('#search-suggestions button').first().click();
 await expect(rows.first()).toBeVisible();
});
test('Desktop chooser remains in view after scrolling',async({browser})=>{
 const page=await browser.newPage({viewport:{width:1366,height:850},hasTouch:false,isMobile:false});
 try{
  await page.goto('/');
  await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);
  await athleteView(page,'results');
  await page.locator('#search').fill('Helsinki');
  await page.locator('#search').press('Enter');
  await page.evaluate(()=>scrollTo({top:1200,behavior:'instant'}));
  const box=await page.locator('#nav-athlete').boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(0);
  await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
  await expect(page.locator('#nav-bouts')).toBeInViewport({ratio:1});
  await page.locator('#nav-bouts').click();
  await expect(page.locator('#bouts-view')).toBeVisible();
 }finally{await page.close();}
});
