const {test,expect}=require('./_fixtures.cjs');
const {athleteView,accountView}=require('./_navigation.cjs');
const event='4744af6079e918ad070730b9';
async function ready(page,url='/'){
 await page.addInitScript(()=>localStorage.setItem('paini-stats-consent','no'));
 await page.route('**/api/kisat*',r=>r.fulfill({status:404,body:'Pages feed'}));
 await page.goto(url);await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);
}
test('Enter in bout search prefers exact words and prefixes over fuzzy neighbours',async({page})=>{
 await ready(page);await athleteView(page,'bouts');await expect(page.locator('#bouts-app')).toBeVisible();
 const input=page.locator('#bout-search-a'),options=page.locator('#bout-options-a [role=option]');
 for(const query of ['Arvi','Arv']){await input.fill(query);await expect(options.first()).toBeVisible();const selected=await options.first().locator('span').first().innerText(),parts=selected.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().split(/[^\p{L}\p{N}]+/u);expect(parts.some(word=>query==='Arvi'?word==='arvi':word.startsWith('arv'))).toBe(true);await input.press('Enter');await expect(input).toHaveValue(selected);}
 await input.fill('Arvi Savolainen');await expect(options.first()).toContainText('Arvi Savolainen');await input.press('Enter');await expect(input).toHaveValue('Arvi Savolainen');
 await input.fill('Savolainem');await expect(options).not.toHaveCount(0);
});
test('linked wrestler and club occupy separate rows in every appearance at 320 pixels',async({page})=>{
 await page.setViewportSize({width:320,height:568});await ready(page,'/#nakyma=kisat&kisa='+event+'&kisavalilehti=bouts');
 await page.locator('#kisat-filters').evaluate(e=>e.open=true);await page.locator('#kisat-query').fill('Edvin Kin');await page.locator('#kisat-query').press('Escape');
 const side=page.locator('.kisat-side').filter({hasText:'Edvin Kin'}).first(),name=side.getByRole('link',{name:'Edvin Kin',exact:true}),club=side.getByRole('link',{name:'ESTONIA',exact:true});
 for(const appearance of ['current','arena','clarity','copper']){await page.evaluate(value=>{const select=document.getElementById('appearance');select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}));},appearance);await expect(name).toBeVisible();await expect(club).toBeVisible();await expect.poll(()=>side.evaluate(element=>{const links=element.querySelectorAll('div>a'),n=links[0]?.getBoundingClientRect(),c=links[1]?.getBoundingClientRect();return !!n&&!!c&&n.height>0&&c.height>0&&c.top>=n.bottom+3;})).toBe(true);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}
});
test('recent competitions migrate duplicate tabs and keep the latest target without losing other entries',async({page})=>{
 await ready(page,'/#nakyma=account');await page.evaluate(id=>localStorage.setItem('paini-recent-v1',JSON.stringify([...['overview','participants','bouts','results','clubs','brackets'].map(tab=>({title:'Arvo Haavisto (UWW)',hash:'#nakyma=kisat&kisa='+id+'&kisavalilehti='+tab})),{title:'Muu seura',hash:'#seura=Muu+seura'}])),event);await page.reload();await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);await expect(page.locator('#recent-views a')).toHaveCount(2);
 await page.goto('/#nakyma=kisat&kisa='+event+'&kisavalilehti=overview');await expect(page.locator('#kisat-profile-title')).toBeVisible();
 for(const label of ['Osallistujat','Ottelulistat','Tulokset','Seurat'])await page.locator('#kisat-panels').getByRole('button',{name:label,exact:true}).click();
 await expect.poll(()=>page.evaluate(id=>JSON.parse(localStorage.getItem('paini-recent-v1')).filter(e=>new URLSearchParams(e.hash.slice(1)).get('kisa')===id).map(e=>new URLSearchParams(e.hash.slice(1)).get('kisavalilehti')),event)).toEqual(['clubs']);
 await accountView(page);await expect(page.locator('#recent-views a')).toHaveCount(2);await expect(page.locator('#recent-views')).toContainText('Muu seura');await page.locator('#recent-views a').filter({hasText:'Arvo Haavisto'}).click();await expect(page.locator('#kisat-panels [aria-pressed=true]')).toHaveText('Seurat');
});
test('calendar search explains its month scope and translates without a reload',async({page})=>{
 await ready(page,'/#nakyma=calendar&kuukausi=2026-12');await expect(page.locator('#calendar-view')).toHaveAttribute('data-loaded','true');await page.locator('#calendar-filter-panel').evaluate(e=>e.open=true);await page.locator('#calendar-search').fill('Loppiaispainit');await page.locator('#calendar-search').press('Escape');
 for(const [lang,label,empty] of [['fi','Hae valitun kuukauden tapahtumista','Ei osumia tässä kuukaudessa'],['en','Search events in the selected month','No matches in this month'],['sv','Sök evenemang i den valda månaden','Inga träffar denna månad'],['fi','Hae valitun kuukauden tapahtumista','Ei osumia tässä kuukaudessa']]){await page.evaluate(lang=>window.PAINI_I18N.setLanguage(lang),lang);await expect(page.locator('label[for=calendar-search]')).toHaveText(label);await expect(page.locator('#calendar-search')).toHaveAttribute('placeholder',label);await expect(page.locator('#calendar-empty')).toContainText(empty);}
 await page.locator('#calendar-next').click();await expect(page.locator('#calendar-events')).toContainText('Loppiaispainit');
});
