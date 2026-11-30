const {expect}=require('@playwright/test');
async function athleteView(page,view){
 const menu=page.locator('#athlete-navigation-dialog');
 if(!await menu.isVisible())await page.locator('#nav-athlete').click();
 await expect(menu).toBeVisible();
 await page.locator('#nav-'+view).click();
 await expect(menu).toBeHidden();
}
module.exports={athleteView};
