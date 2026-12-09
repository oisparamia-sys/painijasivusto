'use strict';
(function(root){
 function utc(date,time,zone){
  if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time||'')||zone!=='Europe/Helsinki')throw Error('time');
  const target=date+'T'+time,base=Date.parse(target+':00Z'),format=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const local=d=>{const parts=Object.fromEntries(format.formatToParts(d).map(p=>[p.type,p.value]));return parts.year+'-'+parts.month+'-'+parts.day+'T'+parts.hour+':'+parts.minute;};
  const candidates=[120,180].map(offset=>new Date(base-offset*60000)).filter(d=>local(d)===target);if(candidates.length!==1)throw Error('ambiguous time');return candidates[0].toISOString().replace(/[-:]|\.\d{3}/g,'');
 }
 const escape=value=>String(value||'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
 function ics(event,now=new Date()){
  if(!event||!event.id||!event.title||!/^\d{4}-\d{2}-\d{2}$/.test(event.start)||!/^\d{4}-\d{2}-\d{2}$/.test(event.end))throw Error('event');
  const first=new Date(event.start+'T00:00:00Z'),last=new Date(event.end+'T00:00:00Z');if(!Number.isFinite(+first)||!Number.isFinite(+last)||last<first||first.toISOString().slice(0,10)!==event.start||last.toISOString().slice(0,10)!==event.end)throw Error('date');last.setUTCDate(last.getUTCDate()+1);
  const timed=event.startTime!==undefined||event.timeZone!==undefined||event.endTime!==undefined;
  const start=timed?utc(event.start,event.startTime,event.timeZone):null,end=timed&&event.endTime?utc(event.end,event.endTime,event.timeZone):null;if(end&&end<=start)throw Error('end time');
  const dates=timed?['DTSTART:'+start,...(end?['DTEND:'+end]:[])]:['DTSTART;VALUE=DATE:'+event.start.replaceAll('-',''),'DTEND;VALUE=DATE:'+last.toISOString().slice(0,10).replaceAll('-','')];
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Painija.fi//Calendar//FI','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT','UID:'+escape(event.id)+'@painija.fi','DTSTAMP:'+now.toISOString().replace(/[-:]|\.\d{3}/g,''),...dates,'SUMMARY:'+escape(event.title),'LOCATION:'+escape(event.location),'DESCRIPTION:'+escape(event.description),'URL:'+escape(event.sourceUrl),...(event.status==='cancelled'?['STATUS:CANCELLED']:[]),'END:VEVENT','END:VCALENDAR'];
  return lines.map(line=>{let result='',part='';for(const character of line){if(new TextEncoder().encode(part+character).length>75){result+=part+'\r\n';part=' ';}part+=character;}return result+part;}).join('\r\n')+'\r\n';
 }
 function favorites(value,current){
  if(value?.app!=='painija-favorites'||value.version!==1||!Array.isArray(value.athletes)||!Array.isArray(value.clubs)||value.athletes.length>100||value.clubs.length>100)throw Error('backup');
  for(const [kind,items] of [['athletes',value.athletes],['clubs',value.clubs]])for(const item of items)if(typeof item?.id!=='string'||typeof item.label!=='string'||item.label.length>300||(kind==='athletes'?!/^painija-\d{6,}$/.test(item.id):!item.id.trim()||item.id.length>300))throw Error('favorite');
  const merged={...current};for(const kind of ['athletes','clubs']){merged[kind]=[...new Map([...current[kind],...value[kind]].map(item=>[item.id,{id:item.id,label:item.label}])).values()];if(merged[kind].length>100)throw Error('limit');}return merged;
 }
 const model={ics,favorites};if(typeof module==='object'&&module.exports){module.exports=model;return;}root.PAINI_PERSONAL=model;
})(typeof window==='undefined'?globalThis:window);
