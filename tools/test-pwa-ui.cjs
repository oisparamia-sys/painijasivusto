'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function page(saved=new Map()){
 const nodes=new Map(),swEvents={},winEvents={},fields=[{id:'feedback-message',type:'textarea',value:'Unsent feedback',closest:()=>null},{id:'login-password',type:'password',value:'never save this',closest:()=>null},{id:'language',type:'select-one',value:'fi',closest:()=>null}],session={getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)};let reloads=0;
 const node=id=>{if(!nodes.has(id))nodes.set(id,{id,hidden:false,textContent:'',open:id==='feedback-dialog',listeners:{},addEventListener(name,fn){this.listeners[name]=fn;}});return nodes.get(id);};
 const window={localStorage:session,sessionStorage:session,isSecureContext:true,matchMedia:()=>({matches:false}),addEventListener:(name,fn)=>winEvents[name]=fn,PAINI_PAGE_STATE:{capture:()=>({view:'results',results:{search:'Paini'}})}};window.top=window.self=window;
 const document={currentScript:{src:'https://example.test/paini/pwa.js'},getElementById:node,querySelectorAll:()=>fields,activeElement:fields[0],hidden:false,addEventListener(){}};
 const navigator={serviceWorker:{addEventListener:(name,fn)=>swEvents[name]=event=>fn({...event,source:event.source||{scriptURL:'https://example.test/paini/sw.js'}}),getRegistration:()=>new Promise(()=>{})}},location={reload:()=>reloads++};
 vm.runInNewContext(fs.readFileSync('pwa.js','utf8'),{window,document,navigator,location,URL,MessageChannel,localStorage:session,sessionStorage:session,scrollX:0,scrollY:640,setTimeout,clearTimeout,setInterval:()=>0,requestAnimationFrame:fn=>fn(),Event,Date});
 return{saved,nodes,swEvents,fields,window,get reloads(){return reloads;}};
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
