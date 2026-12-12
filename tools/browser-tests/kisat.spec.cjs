const {test,expect}=require('./_fixtures.cjs');
const ids={upcoming:'1'.repeat(24),live:'2'.repeat(24),finished:'3'.repeat(24)};
async function setup(page){
 const state={id:'painija-000067',name:'Oliver Iso-Korpi',fail:false,many:false};
 const events=Object.entries(ids).map(([group,id])=>({id,group,title:{upcoming:'Tuleva kilpailu',live:'Päivän kilpailu',finished:'Marraskuun painit'}[group],date:group==='finished'?'2026-11-29':'2026-12-05',location:'Tampere',stateLabel:group==='live'?'Lähteen mukaan käynnissä':group==='finished'?'Lähteen mukaan päättynyt':'Tuleva kilpailu'}));
 await page.route('**/api/kisat*',async route=>{
  if(state.fail)return route.fulfill({status:503,json:{error:'offline'}});
  const key=new URL(route.request().url()).searchParams.get('competition');
  if(!key)return route.fulfill({json:{version:1,allDates:true,competitions:events,weekend:{from:'2026-12-04',to:'2026-12-06'},checkedAt:'2026-12-03T06:00:00Z'}});
  const competition={...events.find(e=>e.id===key),sourceUrl:'https://turniereklassisch.ringerdb.de/FT/2026/FI/test/indexFIN.htm',links:[{label:'Kilpailukutsu',href:'https://www.painiliitto.fi/kutsu.pdf'},{label:'Ilmoittautuminen',href:'https://www.painiliitto.fi/ilmoittaudu/'}]};
  const person={id:'p',athleteId:state.id,name:state.name,club:'Koovee',category:'U17',weight:'60',place:1};
  const value={version:1,competition,participants:Array.from({length:state.many?80:1},(_,i)=>({...person,id:'p'+i})),placements:key===ids.finished?[person]:[],matches:[],clubs:['Koovee'],registrationCount:81,entriesCheckedAt:'2026-12-03T06:00:00Z',entriesStale:true,checkedAt:'2026-12-03T06:05:00Z',sourceLinks:[],issues:[],stale:false};
  return route.fulfill({json:value});
 });
 await page.goto('/');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);await page.locator('#nav-kisat').click();await expect(page.locator('#kisat-profile-title')).toHaveText('Tuleva kilpailu');return state;
}
test('three groups select correct profiles and share the selected panel',async({page,context})=>{
 await setup(page);await expect(page.locator('#kisat-competition-list')).toContainText('Tuleva kilpailu');
 await page.locator('#kisat-groups [data-group=live]').click();await expect(page.locator('#kisat-profile-title')).toHaveText('Päivän kilpailu');await expect(page.locator('#kisat-profile-state')).toContainText('Lähteen mukaan käynnissä');
 await page.locator('#kisat-groups [data-group=finished]').click();await expect(page.locator('#kisat-profile-title')).toHaveText('Marraskuun painit');await page.locator('#kisat-panels').getByRole('button',{name:'Tulokset',exact:true}).click();await expect(page.locator('.kisat-place')).toHaveText('1.');await expect(page.locator('#kisat-matches')).toBeHidden();
 const link=page.url();const tab=await context.newPage();await setup(tab);await tab.goto(link);await expect(tab.locator('.kisat-place')).toHaveText('1.');await expect(tab.locator('#kisat-groups [data-group=finished]')).toHaveAttribute('aria-pressed','true');await tab.close();
});
test('invitation, registration check and real athlete profile link work on phones',async({page})=>{
 await setup(page);await expect(page.locator('#kisat-registration')).toContainText('81');await expect(page.locator('#kisat-registration')).toContainText('3.12.2026');await expect(page.locator('#kisat-registration')).toContainText('viimeisin päivitys ei onnistunut');
 await expect(page.locator('#kisat-detail').getByRole('link',{name:'Kilpailukutsu',exact:true})).toHaveAttribute('href','https://www.painiliitto.fi/kutsu.pdf');await expect(page.locator('#kisat-detail').getByRole('link',{name:'Ilmoittautuminen',exact:true})).toHaveAttribute('href','https://www.painiliitto.fi/ilmoittaudu/');
 await page.locator('#kisat-panels').getByRole('button',{name:'Osallistujat',exact:true}).click();await page.locator('.kisat-person a').first().click();await expect(page.locator('#wrestler-view')).toBeVisible();await page.goBack();await expect(page.locator('#kisat-view')).toBeVisible();await expect(page.locator('#kisat-competition')).toHaveValue(ids.upcoming);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('participants page in small batches and failed history never shows another competition',async({page})=>{
 const state=await setup(page);state.many=true;await page.locator('#kisat-refresh').click();await page.locator('#kisat-panels').getByRole('button',{name:'Osallistujat',exact:true}).click();await expect(page.locator('.kisat-person')).toHaveCount(50);await page.locator('#kisat-detail').getByRole('button',{name:'Näytä lisää',exact:true}).click();await expect(page.locator('.kisat-person')).toHaveCount(80);
 await page.locator('#kisat-groups [data-group=finished]').click();await expect(page.locator('#kisat-profile-title')).toHaveText('Marraskuun painit');state.fail=true;await page.goBack();await expect(page.locator('#kisat-status')).toHaveAttribute('data-kind','error');await expect(page.locator('#kisat-profile-title')).toBeHidden();await expect(page.locator('.kisat-person')).toHaveCount(0);
});
test('opening a card focuses the competition and one action returns to the list',async({page})=>{
 await setup(page);await page.locator('#kisat-competition-list').getByRole('button',{name:'Tuleva kilpailu',exact:true}).click();await expect(page.locator('#kisat-profile-title')).toBeFocused();await page.locator('#kisat-back-list').click();await expect(page.locator('#kisat-heading')).toBeFocused();
});
test('Pages fallback uses the current accepted result and bout files without a server API',async({page})=>{
 let feed;
 await page.route('**/api/kisat*',route=>route.fulfill({status:404,body:'Not found'}));await page.route('**/kisat-public.json',route=>route.fulfill({json:feed}));
 await page.goto('/');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);
 const value=await page.evaluate(()=>({item:window.PAINI_SHARED_DATA.competitions[0],revision:window.PAINI_DATA_ACCESS.current.databaseRevision}));const event={id:ids.finished,title:value.item.title,date:'2026-11-29',group:'finished',origin:'accepted',sourceUrl:value.item.source,resultSource:value.item.source.replace(/index(?:FIN|ENG)\.htm$/,'index.htm'),links:[]};
 feed={version:1,coreRevision:'a'.repeat(64),resultsRevision:value.revision,generatedAt:new Date().toISOString(),catalog:{version:1,allDates:true,competitions:[event],weekend:{from:'2026-12-04',to:'2026-12-06'}},snapshots:{}};
 await page.goto('/#nakyma=kisat&kisa='+ids.finished+'&kisavalilehti=results');await expect(page.locator('#kisat-profile-title')).toHaveText(value.item.title);await expect(page.locator('.kisat-person').first()).toBeVisible();await expect(page.locator('.kisat-place').first()).toHaveText('1.');await expect(page.locator('.kisat-person a').first()).toHaveAttribute('href',/#painija=/);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('a visited competition remains available when the API loses its connection',async({page,context})=>{
 await setup(page);await page.unroute('**/api/kisat*');await context.setOffline(true);await page.locator('#kisat-refresh').click();await expect(page.locator('#kisat-status')).toHaveAttribute('data-kind','error');await expect(page.locator('#kisat-profile-title')).toHaveText('Tuleva kilpailu');await expect(page.locator('#kisat-registration')).toContainText('81');await context.setOffline(false);
});
test('switching groups during a static feed load shares one request and retains the new selection',async({page})=>{
 let feed,release,requested=false,calls=0;const wait=new Promise(resolve=>release=resolve);
 await page.route('**/api/kisat*',r=>r.fulfill({status:404,body:'Not found'}));await page.route('**/kisat-public.json',async r=>{calls++;requested=true;await wait;return r.fulfill({json:feed});});await page.goto('/');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);const revision=await page.evaluate(()=>window.PAINI_DATA_ACCESS.current.databaseRevision);
 const events=['upcoming','finished'].map(group=>({id:ids[group],title:group==='finished'?'Päättynyt testi':'Tuleva testi',date:'2026-12-05',group,sourceUrl:'https://www.painiliitto.fi/events/test/',links:[]}));feed={version:1,coreRevision:'a'.repeat(64),resultsRevision:revision,generatedAt:new Date().toISOString(),catalog:{version:1,allDates:true,competitions:events,weekend:{from:'2026-12-04',to:'2026-12-06'}},snapshots:Object.fromEntries(events.map(event=>[event.id,{version:1,competition:event,matches:[],participants:[],clubs:[],sourceLinks:[]}]))};
 await page.locator('#nav-kisat').click();await expect.poll(()=>requested).toBe(true);await page.locator('#kisat-groups [data-group=finished]').click();release();await expect(page.locator('#kisat-profile-title')).toHaveText('Päättynyt testi');expect(calls).toBe(1);
});
test('a static feed from another accepted dataset cannot display mismatched people',async({page})=>{
 await page.route('**/api/kisat*',r=>r.fulfill({status:404,body:'Not found'}));await page.route('**/kisat-public.json',r=>r.fulfill({json:{version:1,coreRevision:'a'.repeat(64),resultsRevision:'b'.repeat(64),generatedAt:new Date().toISOString(),catalog:{version:1,allDates:true,competitions:[],weekend:{from:'2026-12-04',to:'2026-12-06'}},snapshots:{}}}));await page.goto('/');await page.waitForFunction(()=>!!window.PAINI_PAGE_STATE);await page.locator('#nav-kisat').click();await expect(page.locator('#kisat-status')).toHaveAttribute('data-kind','error');await expect(page.locator('#kisat-profile-title')).toBeHidden();await expect(page.locator('.kisat-person')).toHaveCount(0);
});
test('a different API result version cannot replace the last valid offline competition',async({page,context})=>{
 await setup(page);await page.route('**/api/kisat*',r=>r.fulfill({json:{version:1,resultsRevision:'b'.repeat(64),competitions:[],weekend:{from:'2026-12-04',to:'2026-12-06'}}}));await page.locator('#kisat-refresh').click();await expect(page.locator('#kisat-status')).toHaveAttribute('data-kind','error');await expect(page.locator('#kisat-profile-title')).toHaveText('Tuleva kilpailu');await page.unroute('**/api/kisat*');await context.setOffline(true);await page.locator('#kisat-refresh').click();await expect(page.locator('#kisat-profile-title')).toHaveText('Tuleva kilpailu');await expect(page.locator('#kisat-registration')).toContainText('81');await context.setOffline(false);
});
test('competition cache pruning always retains the catalog for offline navigation',async({page})=>{
 await setup(page);const result=await page.evaluate(async()=>{for(let i=100;i<126;i++)await window.PAINI_KISAT_DATA.rememberApi('api/kisat?competition='+i.toString(16).padStart(24,'0'),{version:1});const catalog=await window.PAINI_KISAT_DATA.cachedApi('api/kisat'),cache=await caches.open('paini-kisat-views-v1');return {hasCatalog:catalog?.competitions.length===3,entries:(await cache.keys()).length};});expect(result.hasCatalog).toBe(true);expect(result.entries).toBeLessThanOrEqual(20);
});

test('concurrent competition cache writes keep the catalog and enforce the offline cache limit',async({page})=>{
 await setup(page);const result=await page.evaluate(async()=>{await Promise.all(Array.from({length:26},(_,i)=>window.PAINI_KISAT_DATA.rememberApi('api/kisat?competition='+(300+i).toString(16).padStart(24,'0'),{version:1})));const catalog=await window.PAINI_KISAT_DATA.cachedApi('api/kisat'),cache=await caches.open('paini-kisat-views-v1');return {hasCatalog:catalog?.competitions.length===3,entries:(await cache.keys()).length};});expect(result.hasCatalog).toBe(true);expect(result.entries).toBeLessThanOrEqual(20);
});

test('a refresh between pressing and releasing a competition tab preserves the click and keyboard focus',async({page})=>{
 await setup(page);const tab=page.locator('#kisat-panels button[data-panel=participants]');await expect(tab).toBeVisible();await tab.focus();await tab.evaluate(button=>button.addEventListener('pointerdown',()=>{window.__kisatRefresh=window.PAINI_KISAT.refresh();},{once:true}));const box=await tab.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.evaluate(()=>window.__kisatRefresh);await page.mouse.up();await expect(tab).toHaveAttribute('aria-pressed','true');await expect(page.locator('#kisat-detail .kisat-person').first()).toBeVisible();await expect(page.locator('#kisat-refresh')).toBeEnabled();await tab.focus();await page.evaluate(()=>window.PAINI_KISAT.refresh());await expect(tab).toBeFocused();
});
