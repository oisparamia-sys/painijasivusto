"use strict";
(() => {
 const M=window.PAINI_METRICS,$=s=>document.querySelector(s);
 let H,data,clubList,coverage=null,currentClub='',profileId=null,clubTab='overview',rosterPeople=[],rosterLimit=20,clubsLimit=40;
 const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
 const source=(tag,text)=>{const e=node(tag,text);e.translate='no';return e;};
 function action(text,fn,cls=''){const button=node('button',text,cls);button.type='button';button.addEventListener('click',fn);return button;}
 function stat(label,value){const card=node('div',undefined,'feature-stat');card.append(node('span',label),node('strong',String(value)));return card;}
 function rowLink(entry){const li=node('li');li.append(source('strong',entry.item.title),source('p',entry.item.details+' · '+entry.result.category+' '+entry.result.weight+' kg · '+entry.result.place+'.'));li.append(action('Näytä tulokset',()=>H.openCompetition(entry.item)));return li;}
 function meter(parent,label,count,total){const box=node('div',undefined,'coverage-metric');box.append(node('strong',label),node('span',count+' / '+total));const percent=M.ratio(count,total);if(percent!==null){const bar=document.createElement('meter');bar.min=0;bar.max=100;bar.value=percent;bar.setAttribute('aria-label',label);box.append(bar,node('span',percent.toLocaleString({fi:'fi-FI',en:'en-GB',sv:'sv-SE'}[window.PAINI_I18N?.language||'fi'])+' %'));}else box.append(node('span','Ei laskettavissa'));parent.append(box);}
 function coverageBox(parent,value,notes){
  parent.replaceChildren(node('h3','Tallennetun aineiston kattavuus'));
  if(!coverage){parent.append(node('p','Kattavuustietoja ladataan…'));return;}
  if(!value){parent.append(node('p','Ei tallennettuja ottelutietoja.'));return;}
  const home=parent.id==='home-coverage';
  if(!home){const grid=node('div',undefined,'coverage-grid');meter(grid,'Pisteet ilmoitettu',value.points,value.matches);meter(grid,'Voittotapa vahvistettu',value.methods,value.matches);meter(grid,'Hyväksytyt käsitellyistä otteluista',value.matches,value.matches+value.excluded);parent.append(grid);}
  if(notes!==undefined)parent.append(node('p','Tuonnin kattavuusvaroituksia sisältäviä kilpailuja: '+notes));
  if(value.identityConflicts)parent.append(node('p','Henkilöviittauksen tarkistusta odottavia otteluita: '+value.identityConflicts));
  parent.append(node('p',home?'Tallennetut tulokset eivät välttämättä kata kaikkia kilpailuja tai painijoiden koko historiaa.':'Prosentit koskevat tallennettuja ja käsiteltyjä tietoja. Ne eivät osoita, että kaikki kilpailut tai niiden kaikki ottelut olisivat löytyneet.','hint'));
 }
 function renderCoverages(){
  if(!H)return;
  coverageBox($('#home-coverage'),coverage?.total,coverage?coverage.total.competitions-coverage.total.withoutNotes:undefined);
  if(profileId){coverageBox($('#profile-coverage'),coverage?.athletes[profileId]);$('#profile-coverage').append(node('p','Painijan kattavuus koskee kaikkia aineiston vuosia.','hint'));}
  if(currentClub)renderClubCoverage();
  $('#home-bout-count').textContent=coverage?String(coverage.total.matches):'…';
 }
 function renderHome(){
  const counters=$('#home-stats');counters.replaceChildren(stat('Kilpailuja',data.competitions.length),stat('Sijoituksia',data.competitions.reduce((n,c)=>n+c.rows.length,0)));
  const bouts=stat('Otteluita',coverage?coverage.total.matches:'…');bouts.querySelector('strong').id='home-bout-count';counters.append(bouts);
  const list=$('#home-latest');list.replaceChildren();
  [...data.competitions].sort((a,b)=>H.date(b)-H.date(a)||a.title.localeCompare(b.title,'fi')).slice(0,6).forEach(c=>{const card=node('article',undefined,'feature-card');const timestamp=H.date(c);if(timestamp>0){const date=new Date(timestamp),badge=node('div',undefined,'competition-date');badge.setAttribute('aria-hidden','true');badge.append(node('strong',String(date.getUTCDate())),node('span',new Intl.DateTimeFormat({fi:'fi-FI',en:'en-GB',sv:'sv-SE'}[window.PAINI_I18N?.language||'fi'],{month:'short',timeZone:'UTC'}).format(date)));card.append(badge);}card.append(source('h3',c.title),source('p',c.details),node('p',String(c.rows.length)+' kilpailusijoitusta'),action('Näytä tulokset',()=>H.openCompetition(c)));list.append(card);});
 }
 function renderClubs(){
  const query=$('#club-search').value,list=$('#club-list');list.replaceChildren();
  const year=$('#club-list-year')?.value,style=$('#club-list-style')?.value,kind=$('#club-list-kind')?.value;
  const found=clubList.filter(club=>window.PAINI_UTILS.matchesCompetitionQuery(club.name,query)&&(!kind||(kind==='kll'?club.onlyKll:!club.onlyKll))&&club.entries.some(e=>(!year||H.year(e.item)===year)&&(!style||H.style(e.item,e.result)===style)));$('#club-count').textContent=Math.min(clubsLimit,found.length)+' / '+found.length+' seuramerkintää';$('#club-list-more').hidden=found.length<=clubsLimit;if(!found.length){const empty=node('p','Seuroja ei löytynyt. Tyhjennä haku tai muuta rajauksia.');list.append(empty,action('Tyhjennä seurahaku',()=>{$('#club-search').value='';for(const id of ['club-list-year','club-list-kind','club-list-style'])$('#'+id).value='';clubsLimit=40;renderClubs();$('#club-search').focus({preventScroll:true});}));}
  for(const club of found.slice(0,clubsLimit)){const entries=club.entries.filter(e=>(!year||H.year(e.item)===year)&&(!style||H.style(e.item,e.result)===style));const card=node('article',undefined,'feature-card');card.append(source('h3',club.name),node('p',new Set(entries.map(e=>e.result.athleteId)).size+' painijatunnusta · '+new Set(entries.map(e=>M.key(e.item))).size+' kilpailua'),action('Avaa seuran profiili',()=>{if($('#club-year'))$('#club-year').value=year||'';openClub(club.id,true,true,style||'');}));if(club.onlyKll)card.append(node('p','Vain KLL-lähteissä esiintyvä merkintä.','hint'));list.append(card);}
 }
 function renderClubCoverage(){
  const club=clubList.find(c=>c.id===currentClub);if(!club)return;
  // A club's wrestler may have represented other clubs. Do not assign their
  // entire bout history to this club without source-level affiliation proof.
  const box=$('#club-coverage');box.replaceChildren(node('p','Seuran tilastot lasketaan vain tämän seuramerkinnän tulosriveistä. Painijan muiden seurojen tuloksia ei lasketa seuran saavutuksiksi.','hint'));
 }
 function selectClubTab(tab,focus=false){
  if(!['overview','athletes','competitions'].includes(tab))return;clubTab=tab;
  for(const name of ['overview','athletes','competitions']){const button=$('#club-tab-'+name);button.setAttribute('aria-selected',String(name===tab));button.tabIndex=name===tab?0:-1;$('#club-panel-'+name).hidden=name!==tab;}
  if(focus)$('#club-tab-'+tab).focus({preventScroll:true});
 }
 function renderRoster(){
  const query=$('#club-athlete-search').value,found=rosterPeople.filter(person=>window.PAINI_UTILS.matchesCompetitionQuery(person.name,query));
  const roster=$('#club-athletes');roster.replaceChildren();
  for(const person of found.slice(0,rosterLimit)){const li=node('li'),button=action(person.name,()=>H.openProfile(person.id,button));button.translate='no';li.append(button,node('span',' · '+person.entries.length+' tulosriviä'));roster.append(li);}
  if(!found.length)roster.append(node('li','Painijoita ei löytynyt. Tyhjennä nimi tai muuta seuran rajauksia.'));
  $('#club-athlete-count').textContent=Math.min(found.length,rosterLimit)+' / '+found.length+' painijaa';$('#club-athletes-more').hidden=found.length<=rosterLimit;
 }
 function renderClubFilters(){const year=$('#club-year').value;const filters=$('#club-filter-tags');filters.replaceChildren();for(const value of [year,clubStyle?$('#club-style').selectedOptions[0].textContent:''])if(value){const tag=source('span',value);tag.className='calendar-filter-tag';filters.append(tag);}$('#club-active-filters').hidden=!year&&!clubStyle;}
 function clubHash(){const params=new URLSearchParams({seura:currentClub});if($('#club-year').value)params.set('vuosi',$('#club-year').value);if(clubStyle)params.set('painimuoto',clubStyle);return params.toString();}
 function missingClub(show=false){
  currentClub='';clubStyle='';rosterPeople=[];$('#club-year').value='';$('#club-style').value='';$('#club-filter-tags').replaceChildren();$('#club-active-filters').hidden=true;for(const id of ['club-title','club-stats','club-athletes','club-athlete-count','club-year-rows','club-competitions','club-coverage'])$('#'+id).replaceChildren();$('#favorite-club').hidden=true;
  if(show){H.showView('clubs',false,false);$('#club-unavailable').hidden=false;$('#club-unavailable').textContent='Avattua seuramerkintää ei enää löydy päivitetyistä tiedoista. Voit etsiä seuraa uudelleen.';$('#club-unavailable-clear').hidden=false;const url=new URL(location.href);url.hash='nakyma=clubs';history.replaceState(null,'',url.href);}
  return false;
 }
 function openClub(id,updateUrl=true,focus=true,style=clubStyle){
  if(!H)return false;const club=clubList.find(c=>c.id===id);if(!club)return false;if(currentClub!==id){clubTab='overview';rosterLimit=20;$('#club-athlete-search').value='';}currentClub=id;$('#club-style').value=style;clubStyle=$('#club-style').value;$('#club-unavailable').hidden=true;$('#club-unavailable-clear').hidden=true;
  if(updateUrl){const url=new URL(location.href);url.hash=clubHash();history.pushState(null,'',url.href);}
  H.showView('club',false,false);document.title=club.name+' – Painija.fi';$('#club-title').textContent=club.name;window.PAINI_HOME?.selectClub(id);
  const year=$('#club-year').value;renderClubFilters();const entries=club.entries.filter(e=>(!year||H.year(e.item)===year)&&(!clubStyle||H.style(e.item,e.result)===clubStyle));
  const stats=$('#club-stats');stats.replaceChildren(stat('Painijatunnuksia',new Set(entries.map(e=>e.result.athleteId)).size),stat('Kilpailuja',new Set(entries.map(e=>M.key(e.item))).size),stat('Mitalisijoituksia',entries.filter(e=>e.result.place<=3).length));
  const people=new Map();for(const entry of entries){const id=entry.result.athleteId;if(!people.has(id))people.set(id,{name:entry.result.name,entries:[]});people.get(id).entries.push(entry);}
  rosterPeople=[...people].map(([id,person])=>({id,...person})).sort((a,b)=>a.name.localeCompare(b.name,'fi'));renderRoster();selectClubTab(clubTab);
  const years=new Map();for(const e of club.entries.filter(e=>!clubStyle||H.style(e.item,e.result)===clubStyle)){const y=H.year(e.item);if(!years.has(y))years.set(y,[0,0,0,0]);const values=years.get(y);values[Math.min(e.result.place,4)-1]++;}
  const body=$('#club-year-rows');body.replaceChildren();for(const [year,values] of [...years].sort((a,b)=>a[0].localeCompare(b[0],'fi'))){const tr=document.createElement('tr');[year,...values,values.reduce((a,b)=>a+b,0)].forEach((value,i)=>{const cell=node(i?'td':'th',String(value));if(!i)cell.scope='row';tr.append(cell);});body.append(tr);}
  const competitions=$('#club-competitions');competitions.replaceChildren();const seen=new Set();for(const e of [...entries].sort((a,b)=>H.date(b.item)-H.date(a.item))){if(seen.has(M.key(e.item)))continue;seen.add(M.key(e.item));const li=node('li');li.append(source('strong',e.item.title),source('p',e.item.details),node('p',String(entries.filter(entry=>M.key(entry.item)===M.key(e.item)).length)+' kilpailusijoitusta'),action('Näytä tulokset',()=>H.openCompetition(e.item)));competitions.append(li);}
  renderClubCoverage();if(focus){window.scrollTo({top:0,left:0,behavior:'instant'});$('#club-title').focus({preventScroll:true});}return true;
 }
 function profile(entries,id){
  if(!H)return;profileId=id;window.PAINI_HOME?.selectAthlete(id);const values=M.highlights(entries,H.date),parent=$('#career-highlights');parent.replaceChildren(node('h3','Uran kohokohdat tässä aineistossa'));
  const stats=node('div',undefined,'feature-stats');stats.append(stat('Kilpailuvoittoja',values.wins),stat('Mitalisijoituksia',values.medals));if(values.bestSm)stats.append(stat('Paras SM-sijoitus',values.bestSm.result.place+'.'));parent.append(stats);
  if(values.bestSm){const list=node('ul',undefined,'feature-results');list.append(rowLink(values.bestSm));parent.append(list);}
  parent.append(node('h4','Viimeisimmät tulokset'));const recent=node('ul',undefined,'feature-results');values.recent.forEach(e=>recent.append(rowLink(e)));parent.append(recent,node('p','Kohokohdat koskevat koko tallennettua aineistoa. Vuosirajaus ei muuta tätä yhteenvetoa.','hint'));coverageBox($('#profile-coverage'),coverage?.athletes[id]);$('#profile-coverage').append(node('p','Painijan kattavuus koskee kaikkia aineiston vuosia.','hint'));
 }
 function refreshFeatureYears(){
  const years=[...new Set(data.competitions.map(H.year))].sort((a,b)=>a==='Ei päivämäärää'?1:b==='Ei päivämäärää'?-1:Number(b)-Number(a));for(const id of ['club-year','club-list-year','home-year','bouts-year','favorite-year']){const el=$('#'+id);if(!el)continue;const selected=el.value;el.replaceChildren(new Option('Kaikki vuodet',''));for(const year of years)el.add(new Option(year,year));el.value=selected;}
 }
 function init(hooks){
  if(!$('#home-view'))return;H=hooks;data=hooks.data;clubList=M.clubs(data);
  $('#home-search-form').addEventListener('submit',event=>{event.preventDefault();$('#search').value=$('#home-search').value;$('#competition').value='';$('#competition-search').value='';H.search();$('#result-year').value=$('#home-year')?.value||'';$('#result-style').value=$('#home-style')?.value||'';$('#club').value='';$('#category').value='';H.search();H.showView('results');});
  document.querySelectorAll('[data-open-view]').forEach(button=>button.addEventListener('click',()=>H.showView(button.dataset.openView)));
  const resetClubs=()=>{clubsLimit=40;$('#club-unavailable').hidden=true;$('#club-unavailable-clear').hidden=true;renderClubs();};$('#club-search').addEventListener('input',resetClubs);for(const id of ['club-list-year','club-list-kind','club-list-style'])$('#'+id)?.addEventListener('change',resetClubs);
  $('#club-list-more').addEventListener('click',()=>{const previous=clubsLimit;clubsLimit+=40;renderClubs();$('#club-list').children[previous]?.querySelector('button')?.focus({preventScroll:true});});
  $('#club-unavailable-clear').addEventListener('click',()=>{for(const id of ['club-search','club-list-year','club-list-kind','club-list-style'])$('#'+id).value='';resetClubs();$('#club-search').focus({preventScroll:true});});
  const filterClub=()=>{if(currentClub){openClub(currentClub,false,false,$('#club-style').value);const url=new URL(location.href);url.hash=clubHash();history.replaceState(null,'',url.href);}};
  $('#club-year').addEventListener('change',filterClub);$('#club-style').addEventListener('change',filterClub);$('#club-clear-filters').addEventListener('click',()=>{$('#club-year').value='';$('#club-style').value='';filterClub();$('#club-year').focus({preventScroll:true});});
  for(const tab of ['overview','athletes','competitions'])$('#club-tab-'+tab).addEventListener('click',()=>selectClubTab(tab));
  document.querySelector('.club-profile-tabs').addEventListener('keydown',event=>{const tabs=['overview','athletes','competitions'],index=tabs.indexOf(clubTab);let next;if(event.key==='ArrowRight')next=tabs[(index+1)%3];if(event.key==='ArrowLeft')next=tabs[(index+2)%3];if(event.key==='Home')next=tabs[0];if(event.key==='End')next=tabs[2];if(next){event.preventDefault();selectClubTab(next,true);}});
  $('#club-athlete-search').addEventListener('input',()=>{rosterLimit=20;renderRoster();});
  $('#club-athletes-more').addEventListener('click',()=>{const previous=rosterLimit;rosterLimit+=20;renderRoster();$('#club-athletes').children[previous]?.querySelector('button')?.focus({preventScroll:true});});
  window.PAINI_SEARCH_ASSIST?.attach('club-athlete-search',null,()=>rosterPeople.map(person=>({label:person.name,value:person.name,words:window.PAINI_UTILS.searchWords(person.name)})));
  refreshFeatureYears();
  renderHome();renderClubs();window.addEventListener('paini-language-change',()=>{renderHome();renderCoverages();if(currentClub)renderClubFilters();});
  coverage=window.PAINI_COVERAGE||null;
  renderCoverages();
  window.PAINI_SEARCH_ASSIST?.mount(data);
  window.PAINI_HOME?.mount({data,registry:window.PainiRegistry,clubs:clubList,date:H.date,year:H.year,style:H.style,utils:window.PAINI_UTILS,openProfile:id=>H.openProfile(id),openClub,openCompetition:H.openCompetition});
 }
 let clubStyle='';
 const capture=()=>!H?null:({club:currentClub,clubStyle,clubTab,rosterLimit,clubsLimit,fields:Object.fromEntries(['home-search','club-search','club-year','home-year','home-style','club-list-year','club-list-style','club-list-kind','club-athlete-search','bouts-year','favorite-year','favorite-style'].map(id=>[id,$('#'+id).value]))});
 const restore=(state,showMissing=false)=>{if(!state||!H)return;for(const [id,value]of Object.entries(state.fields||{})){const el=document.getElementById(id);if(el&&typeof value==='string')el.value=value;}clubsLimit=Number.isSafeInteger(state.clubsLimit)&&state.clubsLimit>=40?state.clubsLimit:40;renderClubs();if(state.club){if(!clubList.some(club=>club.id===state.club))return missingClub(showMissing);currentClub=state.club;clubTab=state.clubTab||'overview';rosterLimit=Number.isSafeInteger(state.rosterLimit)&&state.rosterLimit>=20?state.rosterLimit:20;openClub(currentClub,false,false,state.clubStyle||'');}return true;};
 window.PAINI_FEATURES={update:bundle=>{data=bundle.data;refreshFeatureYears();window.PAINI_SEARCH_ASSIST?.update(data);clubList=M.clubs(data);coverage=bundle.coverage;renderHome();renderClubs();renderCoverages();window.PAINI_HOME?.update({data,clubs:clubList});},init,profile,openClub,openClubFromRoute:params=>{$('#club-year').value=params.get('vuosi')||'';if(!openClub(params.get('seura'),false,false,params.get('painimuoto')||''))return missingClub(true);return true;},capture,restore,hashFor:view=>view==='club'?clubHash():null,onView:view=>{if(view==='clubs')renderClubs();if(view==='home')window.PAINI_CALENDAR?.check();},competitionCoverage:()=>{} /* Compatibility with an older cached script.js. */};
})();
