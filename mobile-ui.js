"use strict";
(() => {
 // Keep the personal dashboard available in local previews only.
 const preview=location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname);
 const account=document.getElementById('nav-account');
 if(account&&preview)account.hidden=false;
 if(account&&!preview){
  document.getElementById('home-view').append(document.getElementById('home-notifications'));
  document.getElementById('account-view').remove();
  account.remove();
 }
 const media=window.matchMedia('(max-width: 700px)');
 const touchNav=window.matchMedia('(max-width: 700px), (any-pointer: coarse)');
 const panels=['kisat-filters','calendar-filter-panel','site-settings','result-filters','profile-share-details','result-help','bouts-help','profile-information','profile-charts','profile-coverage-details'];
 const navigation=['home','athlete','kisat','calendar','account'];
 const labels={fi:['Etusivu','Painija','Kisat','Kalenteri','Profiili'],en:['Home','Wrestler','Meets','Calendar','Profile'],sv:['Hem','Brottare','Tävlingar','Kalender','Profil']};
 function language(){const values=labels[window.PAINI_I18N?.language||'fi']||labels.fi;navigation.forEach((id,i)=>{const label=document.getElementById('nav-'+id)?.querySelector('.nav-mobile-label');if(label)label.textContent=values[i];});}
 function layout(){for(const id of panels){const el=document.getElementById(id);if(el){const focused=el.contains(document.activeElement);const compact=id==='site-settings'?touchNav.matches:media.matches;el.open=!compact;if(compact&&focused)el.querySelector('summary')?.focus({preventScroll:true});}}}
 function update(){
  const ids=['competition','result-style','result-year','club','category'],count=ids.filter(id=>document.getElementById(id)?.value).length+(document.getElementById('result-sort')?.value&&document.getElementById('result-sort').value!=='newest'?1:0);
  const badge=document.getElementById('filter-choice-count');if(badge){badge.textContent=String(count);badge.hidden=!count;}
  const reset=document.getElementById('reset-filters');if(reset)reset.hidden=!count&&!document.getElementById('search')?.value;
 }
 document.addEventListener('keydown',event=>{if(event.key!=='Escape'||event.defaultPrevented||document.querySelector('dialog[open]'))return;const panel=document.getElementById('site-settings'),toggle=panel?.querySelector('summary');if(panel?.open&&toggle&&getComputedStyle(toggle).display!=='none'){panel.open=false;toggle.focus({preventScroll:true});event.preventDefault();}});
 const nav=document.querySelector?.('.view-nav');
 function navigationSpace(){if(!nav)return;const style=document.documentElement.style;if(touchNav.matches)style.setProperty('--paini-navigation-height',Math.ceil(nav.getBoundingClientRect().height)+'px');else style.removeProperty('--paini-navigation-height');}
 if(nav&&typeof ResizeObserver==='function')new ResizeObserver(navigationSpace).observe(nav);
 touchNav.addEventListener("change",()=>{layout();navigationSpace();});
 layout();language();update();navigationSpace();media.addEventListener('change',()=>{layout();navigationSpace();});window.addEventListener('paini-language-change',language);
 document.addEventListener('input',update);document.addEventListener('change',update);window.addEventListener('paini-data-ready',update);
 window.PAINI_MOBILE={update};
})();
