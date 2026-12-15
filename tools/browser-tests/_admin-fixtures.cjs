const vm=require('node:vm'),fs=require('node:fs');
// Authentication and disclosure interactions do not depend on thousands of
// unrelated rows in the production review queue. The real-data startup and
// layout cases remain separate integration tests.
const context={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('../../athlete-registry.js'),'utf8'),context);
const tiny=context.window.PainiRegistry.initialize({version:1,competitions:[{title:'Aiempi kilpailu',details:'Helsinki, 1.1.2026',fileInfo:'Testi',source:'https://turniereklassisch.ringerdb.de/VT/2026/FI/test/indexFIN.htm',rows:[{name:'A Testi',place:1,club:'Testiseura',category:'Pojat',weight:'36'}]}]});
async function useSmallAdminData(page){
 await page.route('**/data.js?*',r=>r.fulfill({contentType:'application/javascript',body:'window.PAINI_SHARED_DATA = '+JSON.stringify(tiny)+';'}));
 await page.route('**/muutosjono.json',r=>r.fulfill({json:{version:1,proposals:[],history:[]}}));
 await page.route('**/tietovarasto/index.json',r=>r.fulfill({json:{version:1,versions:[],runs:[]}}));
}
module.exports={useSmallAdminData};
