"use strict";
(() => {
 if(window.top===window.self)return;
 let pathname=location.pathname;try{pathname=decodeURIComponent(pathname);}catch{}
 const admin=/\/(?:yllapito|painijat|automaattihaku|kilpailut|tietokanta|lahde)\.html$/.test(pathname);
 let sameOrigin=false;try{sameOrigin=window.parent.location.origin===location.origin;}catch{}
 if(!admin&&sameOrigin)return;
 // A secondary safeguard on static hosting. Native frame-ancestors still
 // requires an HTTP response header; this script does not replace that header.
 document.documentElement.style.display='none';
 document.addEventListener('DOMContentLoaded',()=>document.body.replaceChildren(),{once:true});
})();
