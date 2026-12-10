"use strict";
document.getElementById('clear-local')?.addEventListener('click',async()=>{
 let failed=false;for(const key of ['paini-notice-dismissals-v1','paini-interests-v1','paini-public-notices-v2','paini-recent-v1','paini-stats-consent','paini-stats-dismissed-until','paini-home-v1','paini-notifications-v1','paini-language','paini-theme','paini-appearance-v1','paini-calendar-v1','paini-pwa-deferred:'+new URL('.',location.href).pathname,'paini-offline-manifest:'+new URL('.',location.href).pathname])try{localStorage.removeItem(key);}catch{failed=true;}
 try{sessionStorage.removeItem('paini-pwa-update:'+new URL('.',location.href).pathname);sessionStorage.removeItem('paini-pwa-update:'+new URL('.',location.href).pathname+':reloaded');}catch{failed=true;}
 try{
  const prefix='paini-shell-'+encodeURIComponent(new URL('.',location.href).pathname)+'-';
  const base=new URL('.',location.href);for(const name of await caches.keys()){if(name==='paini-release-meta-'+encodeURIComponent(new URL('.',location.href).pathname)||name.startsWith(prefix)){await caches.delete(name);continue;}if(!['paini-data-v1','paini-calendar-v1','paini-kisat-data-v1','paini-kisat-views-v1'].includes(name))continue;const cache=await caches.open(name);for(const request of await cache.keys()){const url=new URL(request.url);if(url.origin===base.origin&&url.pathname.startsWith(base.pathname))await cache.delete(request);}}
 }catch{failed=true;}
 try{for(const registration of await navigator.serviceWorker?.getRegistrations()||[]){const script=registration.active?.scriptURL||registration.waiting?.scriptURL||registration.installing?.scriptURL;if(script&&new URL(script).pathname===new URL('sw.js',location.href).pathname)await registration.unregister();}}catch{failed=true;}
 document.getElementById('clear-status').textContent=failed?'Kaikkia tallennuksia ei voitu poistaa. Voit poistaa sivuston tiedot selaimen asetuksista.':'Suosikit, valinnat ja aineistovälimuisti poistettu. Avaa sivusto uudelleen, jotta oletusvalinnat tulevat käyttöön.';
});
