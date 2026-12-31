const {expect}=require('@playwright/test');
async function athleteView(page,view){
 const menu=page.locator('#athlete-navigation-dialog');
 if(!await menu.isVisible())await page.locator('#nav-athlete').click();
 await expect(menu).toBeVisible();
 await page.locator('#nav-'+view).click();
 await expect(menu).toBeHidden();
}
async function accountView(page){if(!await page.locator('#account-view').isVisible())await page.locator('#nav-account').click();await expect(page.locator('#account-view')).toBeVisible();}
async function clubsView(page){await accountView(page);await page.locator('#nav-clubs').click();await expect(page.locator('#clubs-view')).toBeVisible();}
// The current month can legitimately have no remaining events.
async function calendarWithEvents(page){
 await page.locator('#nav-calendar').click();
 await expect(page.locator('#calendar-view')).toHaveAttribute('data-loaded','true');
 const first=page.locator('#calendar-events [data-event-id]').first();
 if(!await first.isVisible()){
  await expect(page.locator('#calendar-empty')).toBeVisible();
  const past=page.locator('#calendar-past');
  if(await past.isVisible())await past.click();
  else{
   const event=require('../../calendar-data.json').events.find(e=>e.status==='scheduled');
   await page.selectOption('#calendar-month',event.start.slice(0,7));
  }
 }
 await expect(first).toBeVisible();
}
module.exports={athleteView,accountView,clubsView,calendarWithEvents};
