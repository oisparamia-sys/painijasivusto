'use strict';
const base=require('@playwright/test');
// Every test owns its notice feed. A real administrator publishing a notice must
// not change unrelated browser tests or consume the production service quota.
// Page-level routes in notice tests take precedence over this empty default.
const test=base.test.extend({browser:[async({browser},use)=>{
 const original=browser.newContext;
 browser.newContext=async function(options){
  const context=await original.call(browser,options);
  await context.route('**/rest/v1/rpc/paini_public_notices',route=>route.fulfill({json:{version:2,checkedAt:new Date().toISOString(),notices:[]}}));
  return context;
 };
 try{await use(browser);}finally{browser.newContext=original;}
},{scope:'worker'}]});
module.exports={...base,test};
