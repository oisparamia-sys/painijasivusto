'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function page(saved=new Map(),options={}){
 const nodes=new Map(),swEvents={},winEvents={},fields=[{id:'feedback-message',type:'textarea',value:'Unsent feedback',closest:()=>null},{id:'login-password',type:'password',value:'never save this',closest:()=>null},{id:'language',type:'select-one',value:'fi',closest:()=>null}],session={getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)};let reloads=0;
 const node=id=>{if(!nodes.has(id))nodes.set(id,{id,hidden:false,textContent:'',attributes:{},setAttribute(name,value){this.attributes[name]=value;},removeAttribute(name){delete this.attributes[name];},open:id==='feedback-dialog',listeners:{},addEventListener(name,fn){this.listeners[name]=fn;}});return nodes.get(id);};
 const window={localStorage:session,sessionStorage:session,isSecureContext:true,matchMedia:()=>({matches:!!options.installed}),addEventListener:(name,fn)=>winEvents[name]=fn,PAINI_PAGE_STATE:{capture:()=>({view:'results',results:{search:'Paini'}})}};window.self=window;window.top=options.embedded?{}:window;
 const document={currentScript:{src:'https://example.test/paini/pwa.js'},getElementById:node,querySelectorAll:()=>fields,activeElement:fields[0],hidden:false,addEventListener(){}};
 const navigator={serviceWorker:{addEventListener:(name,fn)=>swEvents[name]=event=>fn({...event,source:event.source||{scriptURL:'https://example.test/paini/sw.js'}}),getRegistration:()=>new Promise(()=>{}),...options.serviceWorker},onLine:true},location={reload:()=>reloads++};
 if(options.storageDisabled)Object.defineProperty(window,'localStorage',{get(){throw Error('Storage blocked');}});
 if(options.unsupported)delete navigator.serviceWorker;
 const schedule=(fn,ms)=>{if(options.checkTimers&&ms===20000){const timer={fn,ms,cancelled:false,unref(){}};options.checkTimers.push(timer);return timer;}return setTimeout(fn,ms);},cancel=timer=>{if(options.checkTimers?.includes(timer))timer.cancelled=true;else clearTimeout(timer);};
 vm.runInNewContext(fs.readFileSync('pwa.js','utf8'),{window,document,navigator,location,URL,MessageChannel,localStorage:session,sessionStorage:session,scrollX:0,scrollY:640,setTimeout:schedule,clearTimeout:cancel,setInterval:()=>0,requestAnimationFrame:fn=>fn(),Event,Date});
 return{saved,nodes,swEvents,winEvents,fields,window,document,get reloads(){return reloads;}};
}
test('multiple activation notifications cause exactly one reload and retain the draft and view',()=>{
 const p=page(),version='b'.repeat(64);for(let n=0;n<5;n++)p.swEvents.message({data:{type:'PAINI_APPLY_UPDATE',version}});assert.equal(p.reloads,1);const saved=JSON.parse(p.saved.get('paini-pwa-update:/paini/'));assert.equal(saved.fields['feedback-message'].value,'Unsent feedback');assert.equal(saved.state.results.search,'Paini');assert.equal(saved.scroll.top,640);assert.equal(saved.feedback,true);assert.equal(saved.fields['login-password'],undefined);assert.equal(saved.fields.language,undefined,'global preferences retain their latest shared stored value');
});
test('a stale version notification after reload cannot create an automatic reload loop',()=>{
 const saved=new Map([['paini-pwa-update:/paini/:reloaded','b'.repeat(64)]]),p=page(saved);p.swEvents.message({data:{type:'PAINI_APPLY_UPDATE',version:'b'.repeat(64)}});assert.equal(p.reloads,0);assert.match(p.nodes.get('pwa-settings-status').textContent,/Aiempi näkymä säilytettiin/);
});

test('another project service worker cannot trigger this app update or discard its state',()=>{const p=page();p.swEvents.message({data:{type:'PAINI_APPLY_UPDATE',version:'b'.repeat(64)},source:{scriptURL:'https://example.test/other/sw.js'}});assert.equal(p.reloads,0);assert.equal(p.saved.has('paini-pwa-update:/paini/'),false);});

test('invalid update version messages cannot start a reload loop',()=>{const p=page();for(const version of [{value:'x'},[],null,'not-a-version'])p.swEvents.message({data:{type:'PAINI_APPLY_UPDATE',version}});assert.equal(p.reloads,0);assert.equal(p.saved.has('paini-pwa-update:/paini/'),false);});

test('API-owned result controls are never reapplied as stale generic form values',()=>{const p=page();p.fields.push({id:'competition-search',type:'text',value:'Old competition title',closest:()=>null});p.window.PAINI_PAGE_STATE.capture=()=>({view:'results',results:{'competition-search':'Old competition title',competition:'source-id'}});p.swEvents.message({data:{type:'PAINI_APPLY_UPDATE',version:'b'.repeat(64)}});const saved=JSON.parse(p.saved.get('paini-pwa-update:/paini/'));assert.equal(saved.fields['competition-search'],undefined);assert.equal(saved.state.results.competition,'source-id');});
test('feedback draft metadata and retry identity have one owner during update',()=>{const p=page();p.window.PAINI_FEEDBACK_DRAFT={capture:()=>({text:'Draft',context:'Profile context',pending:{p_id:'same-request'}})};p.swEvents.message({data:{type:'PAINI_APPLY_UPDATE',version:'b'.repeat(64)}});const saved=JSON.parse(p.saved.get('paini-pwa-update:/paini/'));assert.equal(saved.feedbackDraft.pending.p_id,'same-request');assert.equal(saved.feedbackDraft.context,'Profile context');assert.equal(saved.fields['feedback-message'],undefined);});

function registrationFixture(){
 let updates=0,resolve,fail=false,hold=false,rapidFailure=false;const listeners={};const worker={scriptURL:'https://example.test/paini/sw.js',state:'activated',postMessage(message,ports){ports[0].postMessage({version:'a'.repeat(64),documentVersion:'a'.repeat(64)});}};
 const registration={scope:'https://example.test/paini/',active:worker,waiting:null,installing:null,addEventListener(type,fn){listeners[type]=fn;},async update(){updates++;if(fail)throw Error('network');if(hold)await new Promise(r=>resolve=r);if(rapidFailure){const worker={state:'installing',addEventListener(){},removeEventListener(){}};this.installing=worker;listeners.updatefound?.();worker.state='redundant';this.installing=null;}}};
 return {registration,serviceWorker:{controller:worker,getRegistration:async()=>registration},get updates(){return updates;},hold(){hold=true;},release(){hold=false;resolve();},fail(){fail=true;},failedInstall(){rapidFailure=true;}};
}
async function until(predicate){for(let n=0;n<1000&&!predicate();n++)await new Promise(r=>setTimeout(r,1));assert.ok(predicate());}
test('manual update check gives immediate feedback, shares in-flight work, bypasses throttling and records success',async()=>{
 const f=registrationFixture(),p=page(new Map(),{serviceWorker:f.serviceWorker}),button=p.nodes.get('pwa-check-updates');await until(()=>!button.disabled);assert.equal(f.updates,1);
 f.hold();const first=button.listeners.click();assert.equal(button.disabled,true);assert.equal(button.attributes['aria-busy'],'true');assert.equal(p.nodes.get('pwa-settings-status').textContent,'Tarkistetaan päivityksiä…');const second=button.listeners.click();assert.equal(p.nodes.get('pwa-settings-status').textContent,'Tarkistus on jo käynnissä…');await until(()=>f.updates===2);f.release();await Promise.all([first,second]);assert.equal(f.updates,2);assert.equal(button.disabled,false);assert.equal(p.nodes.get('pwa-settings-status').textContent,'Käytössäsi on uusin versio');assert.match(p.nodes.get('pwa-last-check').textContent,/Viimeisin onnistunut tarkistus:/);
 await button.listeners.click();assert.equal(f.updates,3,'manual checks ignore the automatic cooldown');p.document.hidden=true;await button.listeners.click();assert.equal(f.updates,4,'a user action is not silently discarded by embedded-browser visibility state');
 const prior=p.saved.get('paini-pwa-last-check:/paini/');f.fail();await button.listeners.click();assert.equal(button.disabled,false);assert.match(p.nodes.get('pwa-settings-status').textContent,/ei voitu tarkistaa/);assert.equal(p.saved.get('paini-pwa-last-check:/paini/'),prior,'failures never overwrite the last successful check');assert.equal(p.reloads,0);
});
test('embedded and unsupported browsers explain the unavailable check instead of leaving a silent button',()=>{
 for(const options of [{embedded:true},{unsupported:true}]){const p=page(new Map(),options);assert.equal(p.nodes.get('pwa-check-updates').disabled,true);assert.match(p.nodes.get('pwa-settings-status').textContent,/upotetussa|ei tue päivitystarkistusta/);}
});

test('successful checks still show their timestamp when browser storage is blocked',async()=>{const f=registrationFixture(),p=page(new Map(),{serviceWorker:f.serviceWorker,storageDisabled:true});await until(()=>!p.nodes.get('pwa-check-updates').disabled);assert.equal(p.nodes.get('pwa-last-check').hidden,false);assert.match(p.nodes.get('pwa-last-check').textContent,/Viimeisin onnistunut tarkistus:/);});


test('a fast failed installation removed from registration is not reported as the latest release',async()=>{
 const f=registrationFixture(),p=page(new Map(),{serviceWorker:f.serviceWorker}),button=p.nodes.get('pwa-check-updates');await until(()=>!button.disabled);
 const time=p.saved.get('paini-pwa-last-check:/paini/');f.failedInstall();await button.listeners.click();
 assert.match(p.nodes.get('pwa-settings-status').textContent,/ei voitu tarkistaa/);assert.equal(p.saved.get('paini-pwa-last-check:/paini/'),time);assert.equal(button.disabled,false);assert.equal(p.reloads,0);
});

test('a timed-out native update remains one operation and a late success repairs its status',async()=>{
 const timers=[],f=registrationFixture(),p=page(new Map(),{serviceWorker:f.serviceWorker,checkTimers:timers,installed:true}),button=p.nodes.get('pwa-check-updates');await until(()=>!button.disabled);const previous=p.saved.get('paini-pwa-last-check:/paini/');
 f.hold();let pending=button.listeners.click();await until(()=>f.updates===2);timers.filter(t=>!t.cancelled).at(-1).fn();await pending;assert.equal(button.disabled,false);assert.equal(p.saved.get('paini-pwa-last-check:/paini/'),previous);
 for(let n=0;n<3;n++){pending=button.listeners.click();await new Promise(r=>setTimeout(r,5));assert.equal(f.updates,2,'a UI timeout must not create another real browser update job');timers.filter(t=>!t.cancelled).at(-1).fn();await pending;}
 assert.match(p.nodes.get('pwa-settings-status').textContent,/sovellus uudelleen/);f.release();await until(()=>p.nodes.get('pwa-settings-status').textContent==='Käytössäsi on uusin versio');assert.equal(button.disabled,false);assert.notEqual(p.saved.get('paini-pwa-last-check:/paini/'),previous);assert.equal(p.reloads,0);
 await button.listeners.click();assert.equal(f.updates,3,'a completed browser operation allows a genuinely new check');
});

function waitingWorker(f,onActivate=()=>{}){return {scriptURL:'https://example.test/paini/sw.js',state:'installed',postMessage(message,ports){if(message.type==='PAINI_ACTIVATE_UPDATE'){onActivate();ports[0]?.postMessage({type:'PAINI_ACTIVATION_ACK',version:'b'.repeat(64)});}else ports[0]?.postMessage({version:'b'.repeat(64),documentVersion:'a'.repeat(64)});}};}
test('an automatic focus check does not start a competing native update while a verified release waits',async()=>{
 const f=registrationFixture(),p=page(new Map(),{serviceWorker:f.serviceWorker});await until(()=>!p.nodes.get('pwa-check-updates').disabled);f.registration.waiting=waitingWorker(f);
 await p.winEvents.focus();assert.equal(f.updates,1);assert.equal(p.nodes.get('pwa-settings-apply').hidden,false);
 await p.nodes.get('pwa-check-updates').listeners.click();assert.equal(f.updates,2,'a manual check can still look for a newer release');
});
test('applying an update waits for the current native check and repeated clicks share one activation',async()=>{
 const f=registrationFixture(),p=page(new Map(),{serviceWorker:f.serviceWorker});await until(()=>!p.nodes.get('pwa-check-updates').disabled);let activations=0;f.registration.waiting=waitingWorker(f,()=>activations++);f.hold();const checking=p.nodes.get('pwa-check-updates').listeners.click();await until(()=>f.updates===2);
 const first=p.nodes.get('pwa-settings-apply').listeners.click(),second=p.nodes.get('pwa-settings-apply').listeners.click();assert.equal(first,second);assert.equal(activations,0);assert.equal(p.nodes.get('pwa-settings-apply').disabled,true);
 f.release();await Promise.all([checking,first]);assert.equal(activations,1);p.swEvents.message({data:{type:'PAINI_APPLY_UPDATE',version:'b'.repeat(64)}});assert.equal(p.reloads,1);assert.ok(p.saved.has('paini-pwa-update:/paini/'));
});
test('a timed-out activation wait keeps the working release and a late check cannot unexpectedly reload it',async()=>{
 const timers=[],f=registrationFixture(),p=page(new Map(),{serviceWorker:f.serviceWorker,checkTimers:timers});await until(()=>!p.nodes.get('pwa-check-updates').disabled);let activations=0;f.registration.waiting=waitingWorker(f,()=>activations++);f.hold();const checking=p.nodes.get('pwa-check-updates').listeners.click();await until(()=>f.updates===2);
 const applying=p.nodes.get('pwa-settings-apply').listeners.click();timers.filter(t=>!t.cancelled).at(-1).fn();await applying;assert.equal(activations,0);assert.equal(p.nodes.get('pwa-settings-apply').disabled,false);assert.match(p.nodes.get('pwa-settings-status').textContent,/ei valmistunut/);
 f.release();await checking;assert.equal(activations,0);assert.equal(p.reloads,0);p.nodes.get('pwa-settings-apply').listeners.click();assert.equal(activations,1);p.swEvents.message({data:{type:'PAINI_APPLY_UPDATE',version:'b'.repeat(64)}});assert.equal(p.reloads,1);
});
