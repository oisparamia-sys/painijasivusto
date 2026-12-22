const {test,expect}=require('./_fixtures.cjs');
const id='4744af6079e918ad070730b9';
async function open(page,panel){
 await page.route('**/api/kisat*',r=>r.fulfill({status:404,body:'Published feed'}));
 await page.goto('/#nakyma=kisat&kisa='+id+'&kisavalilehti='+panel);await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);
 await expect(page.locator('#kisat-detail .kisat-person a').first()).toBeVisible();await expect(page.locator('#kisat-refresh')).toBeEnabled();
}
test('native touch profile links survive a synchronous background render during pointerdown',async({page})=>{
 for(const panel of ['results','participants']){
  await open(page,panel);
  for(let attempt=0;attempt<3;attempt++){
   const link=page.locator('#kisat-detail .kisat-person a').first();await link.scrollIntoViewIfNeeded();const href=await link.getAttribute('href');
   await page.evaluate(()=>document.addEventListener('pointerdown',event=>{const link=event.target.closest('#kisat-detail a[href^="#painija="]');if(!link)return;window.__profileTap={type:event.pointerType,before:link.isConnected,primary:event.isPrimary,button:event.button};window.dispatchEvent(new Event('paini-language-change'));window.__profileTap.after=link.isConnected;},{once:true}));
   await link.tap();expect(await page.evaluate(()=>window.__profileTap)).toEqual({type:'touch',before:true,primary:true,button:0,after:true});await expect(page).toHaveURL(url=>url.hash===href);
   await page.goBack();await expect(page.locator('#kisat-view')).toBeVisible();await expect(page.locator('#kisat-refresh')).toBeEnabled();
  }
 }
});
test('a held profile link survives an actual asynchronous competition refresh',async({page})=>{
 await open(page,'results');const link=page.locator('#kisat-detail .kisat-person a').first();await link.scrollIntoViewIfNeeded();const href=await link.getAttribute('href'),handle=await link.elementHandle(),box=await link.boundingBox();
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();
 try{await page.evaluate(()=>window.PAINI_KISAT.refresh());expect(await handle.evaluate(e=>e.isConnected)).toBe(true);}finally{await page.mouse.up();}
 await expect(page).toHaveURL(url=>url.hash===href);await page.goBack();await expect(page.locator('#kisat-view')).toBeVisible();await expect(page.locator('#kisat-detail .kisat-person a').first()).toBeVisible();
});

test('cancelled touches and window changes release queued updates without leaving stale cards',async({page})=>{
 await open(page,'results');
 for(const reason of ['pointercancel','blur']){
  const link=page.locator('#kisat-detail .kisat-person a').first(),handle=await link.elementHandle();
  await link.evaluate(element=>element.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:41,isPrimary:true,pointerType:'touch',button:0})));
  await page.locator('#kisat-query').evaluate(element=>{element.value='qzx-no-matches';element.dispatchEvent(new Event('input',{bubbles:true}));});expect(await handle.evaluate(element=>element.isConnected)).toBe(true);
  await page.evaluate(reason=>{if(reason==='pointercancel')document.dispatchEvent(new PointerEvent(reason,{bubbles:true,pointerId:41}));else window.dispatchEvent(new Event(reason));},reason);
  await expect(page.locator('#kisat-detail .kisat-person')).toHaveCount(0);await page.locator('#kisat-clear').click();await expect(page.locator('#kisat-detail .kisat-person a').first()).toBeVisible();
 }
});
