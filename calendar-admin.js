"use strict";
(async()=>{
 const status=document.getElementById('calendar-scan-status');if(!status)return;
 try{const response=await fetch('calendar-report.json',{cache:'no-store'});if(!response.ok)throw Error();const r=await response.json();if(r.version!==1||!Array.isArray(r.months))throw Error();
  status.textContent=(r.ok?'Viimeisin julkaistu hakuraportti: onnistunut haku. ':'Julkaistun raportin haku epäonnistui. Aiempi kalenteri säilytettiin. ')+r.events+' tapahtumaa · '+r.months.length+' tarkistettua kuukautta · '+new Intl.DateTimeFormat('fi-FI',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Helsinki'}).format(new Date(r.checkedAt));
  if(!r.ok&&r.errors?.length)status.textContent+=' '+r.errors.join('; ');
 }catch{status.textContent='Kalenterin hakuraporttia ei voitu ladata. Tarkista GitHubin kalenterihaku.';}
})();
