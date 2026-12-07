'use strict';
(() => {
 const endpoint='https://wufqfkrcbduahtibktdi.supabase.co/rest/v1/rpc/paini_public_notices';
 const key='sb_publishable_Ujrr8qyAJxSszBVeAeVIUA_FSOoScXO',cacheKey='paini-public-notices-v2';
 const host=document.createElement('aside');host.id='service-notice';host.translate=false;host.hidden=true;host.setAttribute('role','status');document.querySelector('main')?.prepend(host);
 let data=null,busy=false,boundary,serverOffset=0,authoritative=false,legacy=null,rendered='';
 function valid(value){
  if(value?.version!==2||!Array.isArray(value.notices)||value.notices.length>1000||!Number.isFinite(Date.parse(value.checkedAt)))return false;
  return value.notices.every(n=>n&&typeof n.id==='string'&&['info','maintenance','outage','update'].includes(n.kind)&&['normal','important','urgent'].includes(n.priority)&&Array.isArray(n.targets)&&n.targets.length&&n.targets.every(t=>['all','home','results','bouts','clubs','calendar','kisat','profile'].includes(t))&&Number.isFinite(Date.parse(n.publishAt))&&(!n.expiresAt||Number.isFinite(Date.parse(n.expiresAt)))&&n.translations?.fi&&Object.entries(n.translations).every(([language,text])=>['fi','en','sv'].includes(language)&&typeof text.title==='string'&&text.title.length<=120&&typeof text.body==='string'&&text.body.length<=4000));
 }
 function view(){for(const [id,name]of [['home','home'],['search','results'],['bouts','bouts'],['clubs','clubs'],['club','clubs'],['wrestler','profile'],['calendar','calendar'],['kisat','kisat']])if(document.getElementById(id+'-view')?.hidden===false)return name;const p=new URLSearchParams(location.hash.slice(1));if(p.has('painija'))return 'profile';if(p.has('seura'))return 'clubs';if(p.has('kilpailu'))return 'results';return p.get('nakyma')||'home';}
 function render(){
  clearTimeout(boundary);const fragment=document.createDocumentFragment();const lang=window.PAINI_I18N?.language||'fi',now=Date.now()+serverOffset;let next=Infinity;
  for(const n of data?.notices||[]){const start=Date.parse(n.publishAt),end=n.expiresAt?Date.parse(n.expiresAt):Infinity;if(start>now){next=Math.min(next,start);continue;}if(end<=now)continue;next=Math.min(next,end);if(!n.targets.includes('all')&&!n.targets.includes(view()))continue;
   const text=n.translations[lang]||n.translations.fi,card=document.createElement('section'),h=document.createElement('strong'),p=document.createElement('p');card.className='notice-card notice-'+n.priority;card.dataset.noticeId=n.id;h.textContent=text.title;p.textContent=text.body;card.append(h,p);fragment.append(card);
  }
  if(!data&&legacy)for(const n of legacy.notices){if(!n||typeof n.message!=='string'||n.message.length>2000)continue;const end=n.expiresAt?Date.parse(n.expiresAt):Infinity;if(end<=now||Number.isNaN(end))continue;next=Math.min(next,end);const p=document.createElement('p');p.textContent=n[lang]||n.message;fragment.append(p);}
  const signature=[...fragment.childNodes].map(n=>n.outerHTML).join('');if(signature!==rendered){host.replaceChildren(fragment);rendered=signature;}host.hidden=!host.children.length;if(Number.isFinite(next))boundary=setTimeout(render,Math.min(2147483647,Math.max(1,next-now+10)));
 }
 try{const saved=JSON.parse(localStorage.getItem(cacheKey)||'null');if(valid(saved)){data=saved;authoritative=true;render();}}catch{}
 async function fallback(signal){if(authoritative)return;try{const r=await fetch('tiedotteet.json',{cache:'no-store',signal});if(!r.ok)return;const value=await r.json();if(value.version===1&&Array.isArray(value.notices)){legacy=value;render();}}catch{}}
 async function refresh(){
  render();if(busy||document.hidden||navigator.onLine===false)return;busy=true;const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000),started=Date.now();
  try{const r=await fetch(endpoint,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:'{}',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal});if(!r.ok)throw Error('notices');const value=await r.json();if(!valid(value))throw Error('shape');
   serverOffset=Date.parse(value.checkedAt)-(started+Date.now())/2;data=value;legacy=null;authoritative=true;try{localStorage.setItem(cacheKey,JSON.stringify(value));}catch{}render();
  }catch{await fallback(controller.signal);}finally{clearTimeout(timeout);busy=false;}
 }
 const observer=new MutationObserver(render);for(const id of ['home','search','bouts','clubs','club','wrestler','calendar','kisat']){const el=document.getElementById(id+'-view');if(el)observer.observe(el,{attributes:true,attributeFilter:['hidden']});}window.addEventListener('popstate',render);window.addEventListener('paini-language-change',render);window.addEventListener('hashchange',render);window.addEventListener('online',refresh);window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});setInterval(refresh,30000);refresh();
})();
