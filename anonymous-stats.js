'use strict';
(() => {
 const allowed=new Set(['home','results','bouts','clubs','calendar','kisat','profile']),KEY='paini-stats-consent';let enabled=false,ready=false;
 const box=document.createElement('label'),input=document.createElement('input'),label=document.createElement('span');box.className='notifications-toggle';input.type='checkbox';input.id='stats-consent';label.textContent='Salli nimettömät näkymälaskurit';box.append(input,label);document.querySelector('.header-preferences')?.append(box);
 function consent(){try{return localStorage.getItem(KEY)==='yes';}catch{return false;}}
 input.checked=consent();input.disabled=true;input.addEventListener('change',()=>{try{localStorage.setItem(KEY,input.checked?'yes':'no');}catch{}count();});
 const sent=new Set();async function count(){if(!ready||!enabled||!consent()||navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return;const p=new URLSearchParams(location.hash.slice(1)),view=p.has('painija')?'profile':p.get('nakyma')||'home';if(!allowed.has(view)||sent.has(view))return;sent.add(view);try{const r=await fetch('https://wufqfkrcbduahtibktdi.supabase.co/rest/v1/rpc/paini_count_view',{method:'POST',headers:{apikey:'sb_publishable_Ujrr8qyAJxSszBVeAeVIUA_FSOoScXO','Content-Type':'application/json'},body:JSON.stringify({p_view:view}),referrerPolicy:'no-referrer',credentials:'omit'});if(!r.ok)sent.delete(view);}catch{sent.delete(view);}}
 fetch('analytics-config.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(v=>{enabled=v?.version===1&&v.enabled===true;input.disabled=!enabled;box.hidden=!enabled;ready=true;count();}).catch(()=>{box.hidden=true;});
 box.hidden=true;window.addEventListener('hashchange',count);document.addEventListener('click',()=>setTimeout(count,0));
})();
