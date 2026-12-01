"use strict";
(() => {
 const section=document.getElementById('pwa-install-options');if(!section)return;
 if(window.top!==window.self){section.hidden=true;return;}
 const $=id=>document.getElementById(id),base=new URL('.',document.currentScript.src),install=$('pwa-install'),status=$('pwa-install-status'),banner=$('pwa-update');
 let activationTimer,prompt=null,registration=null,activating=false,hadController=!!navigator.serviceWorker?.controller;
 function installed(){return window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}
 function showInstalled(){if(installed()){install.hidden=true;status.textContent='Sovellus on avattu kotinäytöstä.';}}
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();prompt=event;install.hidden=installed();});
 install.addEventListener('click',async()=>{if(!prompt)return;install.disabled=true;try{await prompt.prompt();await prompt.userChoice;prompt=null;install.hidden=true;}catch{status.textContent='Asennusta ei voitu käynnistää. Käytä selaimen omaa asennusvalikkoa.';}finally{install.disabled=false;}});
 window.addEventListener('appinstalled',()=>{prompt=null;install.hidden=true;status.textContent='Sovellus asennettu.';});showInstalled();
 if(!('serviceWorker' in navigator)||!window.isSecureContext){status.textContent='Tämä selain ei tue sovelluksen offline-asennusta. Voit silti käyttää sivustoa verkossa.';return;}
 function waiting(){if(registration?.waiting&&navigator.serviceWorker.controller)banner.hidden=false;}
 $('pwa-update-later').addEventListener('click',()=>{banner.hidden=true;});
 $('pwa-update-now').addEventListener('click',()=>{
  if(!registration?.waiting)return;activating=true;$('pwa-update-now').disabled=true;const recover=()=>{activating=false;$('pwa-update-now').disabled=false;$('pwa-update-status').textContent='Päivitys ei valmistunut. Voit yrittää uudelleen.';};clearTimeout(activationTimer);activationTimer=setTimeout(recover,15000);try{registration.waiting.postMessage({type:'PAINI_ACTIVATE_UPDATE'});}catch{clearTimeout(activationTimer);recover();}
 });
 navigator.serviceWorker.addEventListener('message',event=>{if(event.data?.type==='PAINI_UPDATE_OTHER_TABS'){clearTimeout(activationTimer);activating=false;$('pwa-update-now').disabled=false;$('pwa-update-status').textContent='Sulje sivuston muut välilehdet ennen sovelluksen päivittämistä.';}});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{clearTimeout(activationTimer);if(activating&&hadController)location.reload();hadController=true;});
 navigator.serviceWorker.getRegistration(base.href).then(existing=>existing?.scope===base.href?existing:navigator.serviceWorker.register(new URL('sw.js',base),{scope:base.pathname,updateViaCache:'none'})).then(value=>{
  registration=value;registration.update().catch(()=>{});waiting();registration.addEventListener('updatefound',()=>{const worker=registration.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed')waiting();});});
 }).catch(()=>{status.textContent='Offline-tallennusta ei voitu ottaa käyttöön. Sivustoa voi käyttää verkossa.';});
 window.addEventListener('paini-offline-cache',event=>{const notice=$('pwa-offline-status');if(notice)notice.textContent=event.detail?.saved?'Kilpailutulokset ja ottelut on tallennettu tähän selaimeen offline-käyttöä varten.':'Kaikkea aineistoa ei voitu tallentaa tähän selaimeen. Aiempi kokonainen offline-aineisto säilytettiin, jos sellainen oli ladattu.';});
 let last=Date.now();function check(){if(document.hidden||Date.now()-last<60000)return;last=Date.now();registration?.update().catch(()=>{});waiting();}
 window.addEventListener('online',check);document.addEventListener('visibilitychange',check);setInterval(check,15*60*1000);
})();
