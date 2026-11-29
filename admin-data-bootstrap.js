"use strict";
(() => {
  const loader=document.createElement('script');
  loader.src='yllapito-loader.js?fresh='+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  loader.onerror=()=>{
    const message='Ylläpidon ohjelma ei latautunut. Tarkista verkkoyhteys ja avaa sivu uudelleen.';
    for(const id of ['status','scan-report-status','feedback-admin-status']){
      const element=document.getElementById(id);if(element)element.textContent=message;
    }
  };
  document.head.append(loader);
})();
