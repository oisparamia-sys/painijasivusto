const {test,expect}=require('./_fixtures.cjs');
async function ready(page){await page.route('**/api/kisat*',r=>r.fulfill({status:404,body:''}));await page.goto('/');await page.waitForFunction(()=>window.PAINI_PAGE_STATE);}
async function doubledText(page){await page.evaluate(()=>{
 const fonts=window.__auditFonts||(window.__auditFonts=new WeakMap()),elements=[...document.querySelectorAll('body *')].filter(e=>e instanceof HTMLElement);
 for(const element of elements){if(!fonts.has(element))fonts.set(element,element.style.fontSize);element.style.fontSize=fonts.get(element);}
 const sizes=elements.map(element=>[element,parseFloat(getComputedStyle(element).fontSize)]);for(const [element,size]of sizes)element.style.fontSize=size*2+'px';
 });}
test('public views reflow at double text size and bottom navigation labels stay inside their buttons',async({page})=>{
 await page.route('**/analytics-config.json*',r=>r.fulfill({json:{version:1,enabled:true}}));
 await ready(page);
 await expect(page.locator('#stats-consent-panel')).toBeVisible();
 for(const [hash,id]of [['nakyma=home','home-view'],['nakyma=results','search-view'],['nakyma=bouts','bouts-view'],['nakyma=kisat&kisa=4744af6079e918ad070730b9&kisavalilehti=participants','kisat-view'],['nakyma=calendar','calendar-view'],['nakyma=account','account-view'],['nakyma=clubs','clubs-view']]){
  await page.evaluate(hash=>location.hash=hash,hash);await expect(page.locator('#'+id)).toBeVisible();await doubledText(page);
  const overflow=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,elements:[...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>innerWidth+2).map(e=>({tag:e.tagName,id:e.id,class:e.className,text:e.textContent.slice(0,100),right:e.getBoundingClientRect().right})).slice(-12)}));expect(overflow.scrollWidth,hash+' '+JSON.stringify(overflow)).toBeLessThanOrEqual(overflow.width+2);await expect.poll(()=>page.evaluate(()=>parseFloat(getComputedStyle(document.body).paddingBottom)>=document.querySelector('.view-nav').getBoundingClientRect().height+8)).toBe(true);
  const clipped=await page.locator('.view-nav button:visible,.account-totals button:visible').evaluateAll(buttons=>buttons.flatMap(button=>{const box=button.getBoundingClientRect(),labels=[...button.querySelectorAll('span')].filter(e=>e.getClientRects().length);return labels.flatMap(label=>{const range=document.createRange();range.selectNodeContents(label);return [...range.getClientRects()].some(r=>r.left<box.left-1||r.right>box.right+1||r.top<box.top-1||r.bottom>box.bottom+1)?[label.textContent]:[];});}));expect(clipped,hash).toEqual([]);
 }
});
test('direct athlete and competition URLs survive reload and browser back without changing their target',async({page,context})=>{
 await ready(page);const id=await page.evaluate(()=>window.PAINI_SHARED_DATA.competitions[0].rows[0].athleteId),href='#painija='+id;
 await page.goto('/'+href);await expect(page.locator('#wrestler-view')).toBeVisible();const name=await page.locator('#wrestler-title').textContent();expect(name.trim()).not.toBe('');await page.reload();await expect(page.locator('#wrestler-title')).toHaveText(name);
 await page.goto('/#nakyma=kisat&kisa=4744af6079e918ad070730b9&kisavalilehti=results');await expect(page.locator('#kisat-detail .kisat-person a').first()).toBeVisible();const title=await page.locator('#kisat-profile-title').textContent(),link=page.locator('#kisat-detail .kisat-person a').first(),athlete=await link.getAttribute('href');await link.click();await expect(page).toHaveURL(url=>url.hash===athlete);await page.goBack();await expect(page.locator('#kisat-profile-title')).toHaveText(title);await page.reload();await expect(page.locator('#kisat-profile-title')).toHaveText(title);
 const other=await context.newPage();await other.goto(new URL(page.url()).href);await expect(other.locator('#kisat-profile-title')).toHaveText(title);await other.close();
});

test('double text navigation fits every design and language and retains accessible keyboard names',async({page,browserName})=>{
 await ready(page);
 const labels={fi:['Etusivu','Painija','Kisat','Kalenteri','Profiili'],en:['Home','Wrestler','Meets','Calendar','Profile'],sv:['Hem','Brottare','Tävlingar','Kalender','Profil']},ids=['home','athlete','kisat','calendar','account'];
 for(const appearance of ['current','arena','clarity','copper','champions'])for(const language of ['fi','en','sv']){
  await page.evaluate(({appearance,language})=>{const select=document.getElementById('appearance');select.value=appearance;select.dispatchEvent(new Event('change',{bubbles:true}));window.PAINI_I18N.setLanguage(language);},{appearance,language});await doubledText(page);
  for(let i=0;i<ids.length;i++)await expect(page.locator('#nav-'+ids[i])).toHaveAccessibleName(labels[language][i]);
  const clipped=await page.locator('.view-nav .nav-mobile-label:visible').evaluateAll(elements=>elements.flatMap(element=>{const box=element.closest('button').getBoundingClientRect(),range=document.createRange();range.selectNodeContents(element);return [...range.getClientRects()].some(r=>r.left<box.left-1||r.right>box.right+1||r.top<box.top-1||r.bottom>box.bottom+1)?[element.textContent]:[];}));expect(clipped,appearance+' '+language).toEqual([]);
 }
 // WebKit follows Safari's native Option-Tab setting for all controls.
 await page.locator('#nav-home').focus();await page.keyboard.press(browserName==='webkit'?'Alt+Tab':'Tab');await expect(page.locator('#nav-athlete')).toBeFocused();
});
