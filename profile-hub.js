'use strict';
(function(root){
 const KEY='paini-interests-v1',LIMIT=100;
 function route(hash){
  if(typeof hash!=='string'||hash.length>2000||!hash.startsWith('#'))return false;
  const p=new URLSearchParams(hash.slice(1));return p.get('nakyma')==='kisat'&&!!p.get('kisa')||p.get('nakyma')==='calendar'&&!!p.get('kalenteritapahtuma');
 }
 function normalize(value){const seen=new Set();return (Array.isArray(value)?value:[]).filter(e=>e&&typeof e.title==='string'&&e.title.trim()&&e.title.length<=300&&route(e.hash)&&!seen.has(e.hash)&&seen.add(e.hash)).slice(0,LIMIT).map(e=>({title:e.title,hash:e.hash}));}
 if(typeof module==='object'&&module.exports){module.exports={KEY,normalize,route};return;}
 const $=id=>document.getElementById(id),view=$('account-view');if(!view)return;
 const t=(fi,en,sv)=>({fi,en,sv}[root.PAINI_I18N?.language||'fi']);
 const node=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
 let interests=[],storageAvailable=true,accountScroll=0,historyReturn=false,settingsInside=false;
 function read(){try{interests=normalize(JSON.parse(localStorage.getItem(KEY)||'[]'));storageAvailable=true;}catch{interests=[];try{localStorage.getItem(KEY);}catch{storageAvailable=false;}}}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(interests));storageAvailable=true;}catch{storageAvailable=false;}render();}
 const settings=$('site-settings'),settingsHome=settings.parentElement,settingsAnchor=node('span');settingsAnchor.hidden=true;settings.before(settingsAnchor);
 $('account-notifications').append($('home-notifications'));
 const customize=$('home-customize');
 const favoriteContent=$('account-favorites-content');
 for(const el of [customize.querySelector('.extra-filters'),customize.querySelector('.home-favorite-searches'),$('home-selected-heading'),$('home-selected-favorites')])if(el)favoriteContent.append(el);
 customize.querySelector('summary').textContent='Etusivun valinnat';$('account-layout-slot').append(customize);
 $('account-install-slot').append($('pwa-install-options'));
 function text(id,value){const el=$(id);if(el.textContent!==String(value))el.textContent=String(value);}
 function activeInterest(){
  const p=new URLSearchParams(location.hash.slice(1));
  if(p.get('nakyma')==='kisat'&&p.get('kisa')&&!$('kisat-profile-title').hidden)return {title:$('kisat-profile-title').textContent.slice(0,300),hash:'#'+new URLSearchParams({nakyma:'kisat',kisa:p.get('kisa')})};
  const dialog=$('calendar-event-dialog'),event=dialog?.open&&root.PAINI_CALENDAR?.event(dialog.dataset.eventId);
  return event?{title:event.title.slice(0,300),hash:'#'+new URLSearchParams({nakyma:'calendar',kuukausi:event.start.slice(0,7),kalenteritapahtuma:event.id})}:null;
 }
 function render(){
  const summary=root.PAINI_HOME?.summary?.();text('account-athlete-count',summary?.athletes||0);text('account-club-count',summary?.clubs||0);text('account-unread-count',(root.PAINI_NOTIFICATIONS?.unread?.()||0)+(root.PAINI_NOTICES?.unread?.()||0));
  const status=$('account-local-status');status.textContent=!storageAvailable?t('Selain ei salli omien valintojen tallentamista.','Your browser does not allow saving personal choices.','Webbläsaren tillåter inte att egna val sparas.'):!summary?t('Ladataan suosikkeja…','Loading favourites…','Laddar favoriter…'):'';status.hidden=!status.textContent;
  const list=$('account-interest-list');list.replaceChildren();
  for(const item of interests){const li=node('li'),a=node('a',item.title),remove=node('button',t('Poista','Remove','Ta bort'));a.href=item.hash;a.translate='no';remove.type='button';remove.setAttribute('aria-label',t('Poista kiinnostavista: ','Remove from interests: ','Ta bort från intressanta: ')+item.title);remove.addEventListener('click',()=>{interests=interests.filter(e=>e.hash!==item.hash);save();$('account-interests').querySelector('summary').focus({preventScroll:true});});li.append(a,remove);list.append(li);}
  if(!interests.length)list.append(node('li',t('Ei tallennettuja kilpailuja.','No saved competitions.','Inga sparade tävlingar.')));
  for(const button of document.querySelectorAll('[data-save-interest]')){const item=activeInterest(),selected=!!item&&interests.some(e=>e.hash===item.hash);button.disabled=!item;button.setAttribute('aria-pressed',String(selected));button.textContent=selected?t('Poista kiinnostavista','Remove from interests','Ta bort från intressanta'):t('Tallenna kiinnostaviin','Save to interests','Spara som intressant');}
 }
 function addInterestButton(parent){if(!parent)return;const b=node('button');b.type='button';b.dataset.saveInterest='';parent.append(b);b.addEventListener('click',()=>{const item=activeInterest();if(!item)return;if(interests.some(e=>e.hash===item.hash))interests=interests.filter(e=>e.hash!==item.hash);else if(interests.length<LIMIT)interests.push(item);else{statusNotice(t('Kiinnostavien kilpailujen lista on täynnä.','Your competition list is full.','Listan med tävlingar är full.'));return;}save();});}
 function statusNotice(message){const status=$('account-local-status');status.hidden=false;status.textContent=message;const toast=$('favorite-notice');toast.textContent=message;toast.hidden=false;setTimeout(()=>{if(toast.textContent===message)toast.hidden=true;},5000);}
 addInterestButton($('calendar-share')?.parentElement);addInterestButton($('kisat-share')?.parentElement);
 function onView(name){
  const inside=name==='account';if(inside!==settingsInside){settingsInside=inside;if(inside){$('account-settings-slot').append(settings);settings.open=false;}else{settingsHome.insertBefore(settings,settingsAnchor.nextSibling);settings.open=!matchMedia('(max-width: 700px), (any-pointer: coarse)').matches;}}
  if(inside)render();
 }
 document.addEventListener('click',event=>{
  const action=event.target.closest('[data-account-section]');if(!action)return;const section=$(action.dataset.accountSection);if(!section)return;
  if(section.tagName==='DETAILS')section.open=true;if(section.id==='home-notifications')$('notifications-details').open=true;if(section.id==='account-preferences')settings.open=true;
  section.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});const target=section.querySelector('summary,input,select,button');target?.focus({preventScroll:true});
 });
 document.addEventListener('click',()=>{if(!view.hidden)accountScroll=scrollY;},true);
 window.addEventListener('scroll',()=>{if(!view.hidden)accountScroll=scrollY;},{passive:true});
 window.addEventListener('popstate',()=>{historyReturn=true;setTimeout(()=>historyReturn=false,0);},true);
 new MutationObserver(()=>{onView(view.hidden?'other':'account');if(!view.hidden&&historyReturn){const y=accountScroll;requestAnimationFrame(()=>scrollTo({top:y,left:0,behavior:'instant'}));}}).observe(view,{attributes:true,attributeFilter:['hidden']});
 for(const event of ['paini-personal-change','paini-data-ready','paini-language-change','paini-notices-change'])window.addEventListener(event,render);
 window.addEventListener('storage',event=>{if(event.key===KEY||event.key===null){read();render();}});
 window.addEventListener('hashchange',render);new MutationObserver(render).observe($('kisat-profile-title'),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});new MutationObserver(render).observe($('calendar-event-dialog'),{attributes:true,attributeFilter:['open','data-event-id']});
 read();root.PAINI_ACCOUNT=Object.freeze({onView});onView(view.hidden?'other':'account');render();
})(typeof window==='undefined'?globalThis:window);
