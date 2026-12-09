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
module.exports={athleteView,accountView,clubsView};
