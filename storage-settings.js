"use strict";
document.getElementById('clear-local')?.addEventListener('click',async()=>{
 let failed=false;for(const key of ['paini-home-v1','paini-notifications-v1','paini-language','paini-theme','paini-appearance-v1','paini-calendar-v1','paini-offline-manifest:'+new URL('.',location.href).pathname])try{localStorage.removeItem(key);}catch{failed=true;}
 try{
  const prefix='paini-shell-'+encodeURIComponent(new URL('.',location.href).pathname)+'-';
  for(const name of await caches.keys())if(['paini-data-v1','paini-calendar-v1'].includes(name)||name.startsWith(prefix))await caches.delete(name);
 }catch{failed=true;}
 try{for(const registration of await navigator.serviceWorker?.getRegistrations()||[]){const script=registration.active?.scriptURL||registration.waiting?.scriptURL||registration.installing?.scriptURL;if(script&&new URL(script).pathname===new URL('sw.js',location.href).pathname)await registration.unregister();}}catch{failed=true;}
 document.getElementById('clear-status').textContent=failed?'Kaikkia tallennuksia ei voitu poistaa. Voit poistaa sivuston tiedot selaimen asetuksista.':'Suosikit, valinnat ja aineistovälimuisti poistettu. Avaa sivusto uudelleen, jotta oletusvalinnat tulevat käyttöön.';
});
