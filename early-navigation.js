"use strict";
(() => {
 // Run in the head, before the browser restores a previous scroll position.
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 const top=()=>window.scrollTo({top:0,left:0,behavior:'instant'});
 document.addEventListener('DOMContentLoaded',top,{once:true});
 window.addEventListener('pageshow',event=>{if(!event.persisted)top();});
 // Automatic data refresh intentionally has no scroll-reset handler.
 // A second Home tap dismisses this page's panels without changing saved choices.
 document.addEventListener('click',event=>{
  const button=event.target.closest('#nav-home');
  const home=document.getElementById('home-view');
  if(!button||!home||home.hidden)return;
  for(const panel of document.querySelectorAll('#site-settings[open], #home-view details[open]')){
   const summary=panel.querySelector('summary');
   // Desktop header controls are permanently visible and have no visible toggle.
   if(summary&&getComputedStyle(summary).display!=='none')panel.open=false;
  }
  for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
  for(const input of home.querySelectorAll('input[aria-expanded="true"]'))input.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  if(document.activeElement?.matches('input,select,textarea'))document.activeElement.blur();
  window.scrollTo({top:0,left:0,behavior:'instant'});
 },true);

 document.addEventListener('submit',event=>{if(!window.PAINI_PAGE_STATE&&event.target.id==='home-search-form'){event.preventDefault();window.PAINI_PENDING_SEARCH=document.getElementById('home-search').value;window.PAINI_PENDING_HOME_FILTERS={year:document.getElementById('home-year')?.value||'',style:document.getElementById('home-style')?.value||''};document.getElementById('nav-results')?.click();}});
 // The shared athlete entry is available even while result data is loading.
 function athleteNavigation(){
  const button=document.getElementById('nav-athlete'),dialog=document.getElementById('athlete-navigation-dialog');if(!button||!dialog)return;
  let returnFocus=false;
  function placeMenu(){
    if(!dialog.open)return;
    const rect=button.closest('.view-nav').getBoundingClientRect();
    const above=rect.top>innerHeight-rect.bottom;
    dialog.toggleAttribute('data-above',above);
    const offset=above ? innerHeight-rect.top : rect.bottom;
    dialog.style.setProperty('--menu-offset',Math.ceil(Math.max(0,offset))+'px');
  }
  window.addEventListener('scroll',placeMenu,{passive:true});
  window.addEventListener('resize',placeMenu);
  const synchronize=()=>button.setAttribute('aria-pressed',String(['nav-results','nav-bouts'].some(id=>document.getElementById(id)?.getAttribute('aria-pressed')==='true')));
  button.addEventListener('click',()=>{if(dialog.open){returnFocus=true;dialog.close();return;}returnFocus=false;dialog.show();placeMenu();button.setAttribute('aria-expanded','true');(dialog.querySelector('[aria-pressed="true"]')||document.getElementById('nav-results')).focus({preventScroll:true});});
  const close=()=>{returnFocus=true;dialog.close();};
  document.getElementById('athlete-navigation-close').addEventListener('click',close);
  dialog.addEventListener('cancel',()=>{returnFocus=true;});
  document.addEventListener('keydown',event=>{if(dialog.open&&event.key==='Escape'){event.preventDefault();close();}});
  for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{if(dialog.open&&!dialog.contains(e.target)&&!button.contains(e.target)){returnFocus=false;dialog.close();}});
  dialog.addEventListener('close',()=>{button.setAttribute('aria-expanded','false');if(returnFocus)button.focus({preventScroll:true});returnFocus=false;});
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close();}});
  dialog.addEventListener('click',event=>{if(event.target.closest('#nav-results,#nav-bouts')){returnFocus=false;dialog.close();}},true);
  for(const event of ['popstate','hashchange'])window.addEventListener(event,()=>{if(dialog.open){returnFocus=false;dialog.close();}});
  const observer=new MutationObserver(synchronize);for(const id of ['nav-results','nav-bouts'])observer.observe(document.getElementById(id),{attributes:true,attributeFilter:['aria-pressed']});synchronize();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',athleteNavigation,{once:true});else athleteNavigation();
 // Navigation is usable before the large result file or registry has arrived.
 document.addEventListener('click',event=>{
  if(window.PAINI_PAGE_STATE)return;
  const button=event.target.closest('button[id^="nav-"],button[data-open-view]');if(!button)return;
  let view=button.dataset.openView||button.id.slice(4);if(view==='competitions')view='results';if(!['home','results','competitions','bouts','clubs','calendar','kisat','account'].includes(view))return;
  window.PAINI_PENDING_VIEW=view;
  for(const name of ['home','results','competitions','bouts','clubs','calendar','club','kisat','account']){const el=document.getElementById(({results:'search',competitions:'competition'}[name]||name)+'-view');if(el)el.hidden=name!==view;document.getElementById('nav-'+name)?.setAttribute('aria-pressed',String(name===view));}
  const heading=document.getElementById(view==='bouts'?'bouts-heading':view==='results'?'results-heading':view==='competitions'?'competition-heading':view+'-heading');window.scrollTo({top:0,left:0,behavior:"instant"});heading?.focus({preventScroll:true});
  const address=new URL(location.href);address.hash=view==='home'?'':view==='calendar'&&window.PAINI_CALENDAR?window.PAINI_CALENDAR.hashFor():new URLSearchParams({nakyma:view}).toString();history.replaceState(null,'',address.href);if(view==='calendar')window.PAINI_CALENDAR?.open();
 });
})();
