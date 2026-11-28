"use strict";
(function(root){
 const categories={regional:'Alue- ja piirinmestaruudet',kll:'KLL-kilpailut',international:'Kansainväliset turnaukset',sm:'SM-kilpailut',pm:'PM-kilpailut',em:'EM-kilpailut',mm:'MM-kilpailut',cup:'Cup-kilpailut',competition:'Kilpailut','women-competition':'Naisten kilpailut',camp:'Leirit','boys-camp':'Poikien leirit','girls-camp':'Tyttöjen leirit','women-camp':'Naispainin leirit','youth-camp':'Lasten ja nuorten leirit',course:'Koulutukset',meeting:'Kokoukset',other:'Muut tapahtumat'};
 function date(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+'T12:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;}
 function month(value){return typeof value==='string'&&/^20\d{2}-(?:0[1-9]|1[0-2])$/.test(value);}
 function today(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Helsinki',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
 function shift(value,amount){if(!month(value)||!Number.isInteger(amount))throw Error('Kuukausi ei kelpaa');const d=new Date(value+'-15T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+amount);return d.toISOString().slice(0,7);}
 function bounds(value){if(!month(value))throw Error('Kuukausi ei kelpaa');return [value+'-01',new Date(new Date(shift(value,1)+'-01T12:00:00Z').getTime()-86400000).toISOString().slice(0,10)];}
 function url(value){try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null;}catch{return null;}}
 function validate(data){
  if(data?.version!==1||!Array.isArray(data.events)||data.events.length>10000||!date(data.coverage?.start)||!date(data.coverage?.end)||data.coverage.start>data.coverage.end)throw Error('Kalenteriaineisto ei kelpaa');
  const ids=new Set();for(const e of data.events){
   if(typeof e.id!=='string'||!e.id||e.id.length>150||ids.has(e.id)||typeof e.title!=='string'||!e.title.trim()||e.title.length>1000||!date(e.start)||!date(e.end)||e.end<e.start||!Object.hasOwn(categories,e.category)||!['scheduled','cancelled','postponed','removed'].includes(e.status)||typeof e.location!=='string'||typeof e.description!=='string'||e.description.length>30000||!Array.isArray(e.tags)||!e.tags.every(t=>typeof t==='string')||!Array.isArray(e.links))throw Error('Tapahtuman tiedot eivät kelpaa');
   const source=url(e.sourceUrl);if(!source||!['painiliitto.fi','www.painiliitto.fi'].includes(new URL(source).hostname)||e.links.some(link=>typeof link.label!=='string'||!url(link.href)))throw Error('Tapahtuman linkki ei kelpaa');ids.add(e.id);
  }return data;
 }
 function inMonth(e,value){const [start,end]=bounds(value);return e.start<=end&&e.end>=start;}
 function covered(data,value){const [start,end]=bounds(value);return data.coverage.complete===true&&data.coverage.start<=start&&data.coverage.end>=end;}
 function searchable(e,value){const [first,last]=bounds(value),start=e.start<first?first:e.start,end=e.end>last?last:e.end;const a=start.split('-').map(Number),b=end.split('-').map(Number);return [e.title,e.location,categories[e.category],...e.tags,a[2]+(start===end?'':'.–'+b[2])+'.'+a[1]+'.'+a[0]].join(' ');}
 function events(data,value,{query='',category='',matches}={}){
  return data.events.filter(e=>inMonth(e,value)&&(!category||e.category===category)&&(!query.trim()||(matches?matches(searchable(e,value),query):[e.title,e.location,...e.tags].join(' ').toLocaleLowerCase('fi').includes(query.toLocaleLowerCase('fi'))))).sort((a,b)=>a.start.localeCompare(b.start)||a.title.localeCompare(b.title,'fi')||a.id.localeCompare(b.id));
 }
 function months(data){let first=data.coverage.start.slice(0,7),last=data.coverage.end.slice(0,7);for(const e of data.events){if(e.start.slice(0,7)<first)first=e.start.slice(0,7);if(e.end.slice(0,7)>last)last=e.end.slice(0,7);}const out=[];for(let m=first;m<=last&&out.length<240;m=shift(m,1))out.push(m);return out;}
 const api={categories,date,month,today,shift,bounds,url,validate,inMonth,covered,searchable,events,months};if(typeof module==='object'&&module.exports)module.exports=api;else root.PAINI_CALENDAR_CORE=api;
})(typeof window==='undefined'?globalThis:window);
