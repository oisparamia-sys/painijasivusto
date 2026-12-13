const {test,expect}=require('./_fixtures.cjs'),{releases}=require('./_pwa-releases.cjs');
const fs=require('node:fs'),path=require('node:path'),E=require('../export-pwa.cjs');
const endpoint='**/rest/v1/rpc/paini_public_notices',key='paini-public-notices-v2';
const notice=title=>({id:'sync-notice',kind:'info',priority:'normal',targets:['all'],publishAt:'2026-01-01T00:00:00Z',translations:{fi:{title,body:'Testiaineisto, ei tuotantoon.'}}});
async function hidden(page,value){await page.evaluate(value=>{window.__noticeHidden=value;document.dispatchEvent(new Event('visibilitychange'));},value);}
async function visibility(context){await context.addInitScript(()=>{window.__noticeHidden=false;Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.__noticeHidden});});}
async function ready(page,url='/'){await page.goto(url);await page.waitForFunction(()=>window.PAINI_NOTICES&&window.PAINI_PAGE_STATE);}
const dialog=p=>p.locator('#service-notice-dialog');
for(const reverse of [false,true])test('notice feed, edits, withdrawal and dismissal reach '+(reverse?'first':'second')+' opened tab without background polling',async({page,context,browser})=>{
 await visibility(context);const feed={version:2,checkedAt:new Date().toISOString(),notices:[]};let calls=0;
 await context.route(endpoint,r=>{calls++;return r.fulfill({json:feed});});await ready(page);const second=await context.newPage();await ready(second);const [source,target]=reverse?[second,page]:[page,second];
 try{
  await expect.poll(()=>calls).toBe(2);await hidden(target,true);const before=calls;feed.checkedAt=new Date(Date.now()+1000).toISOString();feed.notices=[notice('Uusi kaikille')];await source.evaluate(()=>window.PAINI_NOTICES.refresh());await expect(dialog(source)).toBeVisible();await expect.poll(()=>target.evaluate(key=>JSON.parse(localStorage.getItem(key)).notices[0]?.translations.fi.title,key)).toBe('Uusi kaikille');await expect(target.locator('#service-notice-history')).toContainText('Uusi kaikille');await expect(dialog(target)).toBeHidden();
  await target.evaluate(()=>window.PAINI_NOTICES.refresh());expect(calls).toBe(before+1);await hidden(target,false);await expect(dialog(target)).toBeVisible();expect(calls).toBe(before+1);
  await target.locator('#service-notice-close').click();await expect(dialog(source)).toBeHidden();
  feed.checkedAt=new Date(Date.now()+2000).toISOString();feed.notices=[notice('Olennainen muutos')];await source.evaluate(()=>window.PAINI_NOTICES.refresh());await expect(source.locator('#service-notice-title')).toHaveText('Olennainen muutos');await expect(target.locator('#service-notice-title')).toHaveText('Olennainen muutos');await expect(dialog(target)).toBeVisible();
  // A separate device/profile has independent dismissal storage.
  const independent=await browser.newContext();await independent.route(endpoint,r=>r.fulfill({json:feed}));const other=await independent.newPage();try{await ready(other);await expect(dialog(other)).toBeVisible();await source.locator('#service-notice-close').click();await expect(dialog(target)).toBeHidden();await expect(dialog(other)).toBeVisible();}finally{await independent.close();}
  feed.checkedAt=new Date(Date.now()+3000).toISOString();feed.notices=[];await source.evaluate(()=>window.PAINI_NOTICES.refresh());await expect(target.locator('#service-notice-history li')).toHaveCount(0);await expect(dialog(target)).toBeHidden();
  // Invalid and delayed old snapshots cannot resurrect withdrawn notices.
  await source.evaluate(({key,feed})=>localStorage.setItem(key,JSON.stringify(feed)),{key,feed:{version:2,checkedAt:'invalid',notices:[notice('Virheellinen')]}});await source.evaluate(({key,feed})=>localStorage.setItem(key,JSON.stringify(feed)),{key,feed:{version:2,checkedAt:'2026-01-01T00:00:00Z',notices:[notice('Vanha')]}});await target.evaluate(()=>window.dispatchEvent(new Event('focus')));await expect(target.locator('#service-notice-history li')).toHaveCount(0);
 }finally{await second.close();}
});
test('installed PWA shell receives shared notices and withdrawal without any production connection',async({page,context})=>{
 test.setTimeout(150000);const server=await releases();let forbidden=0;await context.route('https://**/*',r=>{forbidden++;return r.abort();});
 const file=path.join(server.root,'.pwa-notices-fixture.json');let tick=0;const set=notices=>fs.writeFileSync(file,JSON.stringify({version:2,checkedAt:new Date(Date.now()+(++tick)*1000).toISOString(),notices}));
 try{
  set([]);const script=path.join(server.root,'notices.js');fs.writeFileSync(script,fs.readFileSync(script,'utf8').replace('https://wufqfkrcbduahtibktdi.supabase.co/rest/v1/rpc/paini_public_notices',server.address+'notice-fixture'));E.build(server.root);
  const installed=await context.browser().newContext({serviceWorkers:'allow'});await installed.route('https://**/*',r=>{forbidden++;return r.abort();});await visibility(installed);const first=await installed.newPage(),second=await installed.newPage();
  try{await ready(first,server.address);await first.waitForFunction(async()=>{await navigator.serviceWorker.ready;return !!navigator.serviceWorker.controller;});await ready(second,server.address);await hidden(second,true);set([notice('PWA-tiedote')]);await first.evaluate(()=>window.PAINI_NOTICES.refresh());await expect(dialog(first)).toBeVisible();await hidden(second,false);await expect(second.locator('#service-notice-title')).toHaveText('PWA-tiedote');await expect(dialog(second)).toBeVisible();await second.locator('#service-notice-close').click();await expect(dialog(first)).toBeHidden();set([]);await first.evaluate(()=>window.PAINI_NOTICES.refresh());await expect(second.locator('#service-notice-history li')).toHaveCount(0);expect(forbidden).toBe(0);}finally{await installed.close();}
 }finally{await server.close();}
});
test('a hidden first load with an old saved feed checks immediately on activation',async({page,context})=>{
 const old={version:2,checkedAt:'2026-01-01T00:00:00Z',notices:[]};await context.addInitScript(old=>{localStorage.setItem('paini-public-notices-v2',JSON.stringify(old));window.__noticeHidden=true;Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.__noticeHidden});},old);let calls=0;await context.route(endpoint,r=>{calls++;return r.fulfill({json:{version:2,checkedAt:new Date().toISOString(),notices:[notice('Aktivoinnin uusi tiedote')]}});});await ready(page);expect(calls).toBe(0);await hidden(page,false);await expect(dialog(page)).toBeVisible({timeout:3000});await expect(page.locator('#service-notice-title')).toHaveText('Aktivoinnin uusi tiedote');expect(calls).toBe(1);
});
