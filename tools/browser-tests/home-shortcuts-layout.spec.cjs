const {test,expect}=require('./_fixtures.cjs');
test('home shortcut text stays inside its buttons in FI EN SV on narrow phones',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('paini-stats-consent','no'));
 await page.goto('/');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);
 for(const width of [320,390]){
  await page.setViewportSize({width,height:568});
  for(const appearance of ['current','arena','clarity','copper','champions']){
   await page.evaluate(value=>{const el=document.getElementById('appearance');el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}));},appearance);
   for(const language of ['fi','en','sv']){
    await page.evaluate(value=>window.PAINI_I18N.setLanguage(value),language);
    const buttons=page.locator('.hero-shortcuts button:visible');await expect(buttons).toHaveCount(3);
    if(language==='sv'&&appearance==='current')await expect(buttons).toContainText(['Resultatsökning','Öppna matchsökning','Utforska föreningar']);
    await expect.poll(()=>buttons.evaluateAll(elements=>elements.every(button=>{
     const box=button.getBoundingClientRect();if(box.height<44||button.scrollWidth>button.clientWidth+1||button.scrollHeight>button.clientHeight+1)return false;
     const walker=document.createTreeWalker(button,NodeFilter.SHOW_TEXT);let text;
     while(text=walker.nextNode()){if(!text.textContent.trim())continue;const range=document.createRange();range.selectNodeContents(text);for(const r of range.getClientRects())if(r.left<box.left-1||r.right>box.right+1||r.top<box.top-1||r.bottom>box.bottom+1)return false;}
     return true;
    }))).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
   }
  }
 }
 await page.evaluate(()=>{const el=document.getElementById('appearance');el.value='current';el.dispatchEvent(new Event('change',{bubbles:true}));});
 await page.locator('.hero-shortcuts [data-open-view=results]').click();await expect(page.locator('#search-view')).toBeVisible();await page.locator('#nav-home').click();await page.locator('.hero-shortcuts [data-open-view=bouts]').click();await expect(page.locator('#bouts-view')).toBeVisible();
});
