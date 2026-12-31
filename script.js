"use strict";
const $ = selector => document.querySelector(selector);
const boutsBase = new URL('.', document.currentScript?.src || location.href);
let boutsLoading = null;
let boutsBusy = false;
let pendingBoutsState = null;
function loadBouts() {
  if (boutsLoading) return boutsLoading;
  const notice = $('#bouts-load-status'), retry = $('#bouts-retry');
  if (notice) { notice.hidden = false; notice.textContent = 'Ladataan ottelukokeilua…'; }
  if (retry) retry.hidden = true;
  boutsBusy = true;
  boutsLoading = new Promise((resolve,reject) => {
    if(window.PAINI_BOUTS){Promise.resolve(window.PAINI_BOUTS.init(sharedData,window.PainiRegistry)).then(()=>{if(pendingBoutsState){window.PAINI_BOUTS.restore(pendingBoutsState);pendingBoutsState=null;}resolve(true);},reject);return;}
    const script = document.createElement('script');
    script.src = new URL('ottelut.js?fresh='+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),boutsBase).href;
    script.onload = () => {
      try {
        if (!window.PAINI_BOUTS) throw Error('Ottelukokeilu puuttuu');
        Promise.resolve(window.PAINI_BOUTS.init(sharedData,window.PainiRegistry)).then(() => {
          if (pendingBoutsState) { window.PAINI_BOUTS.restore(pendingBoutsState); pendingBoutsState = null; }
          resolve(true);
        },reject).catch(reject);
      } catch (error) { script.remove(); reject(error); }
    };
    script.onerror = () => {script.remove();reject(Error('Ottelukokeilu ei latautunut'));};
    document.head.append(script);
  }).catch(() => {
    boutsLoading = null;
    if (notice) { notice.hidden=false; notice.textContent='Ottelukokeilua ei voitu avata. Tarkista verkkoyhteys ja että käytössä on uusin sivuversio. Tuloshaku toimii edelleen.'; }
    if (retry) retry.hidden=false;
    return false;
  }).finally(()=>{boutsBusy=false;});
  return boutsLoading;
}
window.PAINI_LOAD_BOUTS=loadBouts;
let sharedData = window.PAINI_SHARED_DATA;
const sharedReady = sharedData && sharedData.version === 1 &&
  Array.isArray(sharedData.competitions) && sharedData.competitions.every(valid) &&
  new Set(sharedData.competitions.map(identity)).size === sharedData.competitions.length;
let sharedCompetitions = sharedReady ? sharedData.competitions : [];
let competitions = [...sharedCompetitions];
// Each accepted dataset stays immutable; a verified update swaps the references.
const competitionDates = new WeakMap();
let registryReady = false;
try { window.PainiRegistry.validate(sharedData); registryReady = true; } catch { /* Results remain readable if the registry has not loaded. */ }
const athleteRecords = new Map((registryReady ? sharedData.athleteRegistry.athletes : []).map(a => [a.id, a]));

let profileState = null;
let profileOpener = null;
let resultsScroll = null;
let profileReturnView = "results";
const featureViewNames=["home","clubs","club","calendar","kisat","account"];
let restoreGeneration = 0;
let restoringResults = false;
let resetRestoreScroll = false;
const resultUrlFields={haku:'search',vuosi:'result-year',painimuoto:'result-style',hakuseura:'club',sarja:'category',kilpailuvalinta:'competition',jarjestys:'result-sort'};
function resultRoute(){const params=new URLSearchParams({nakyma:'results'});for(const [key,id] of Object.entries(resultUrlFields)){const value=document.getElementById(id).value;if((!resultDraft||id!=='search')&&value&&(key!=='jarjestys'||value!=='newest'))params.set(key,value);}if(resultsPage)params.set('sivu',String(resultsPage+1));return params.toString();}
function saveResultRoute(){
  if(restoringResults || profileState || $('#search-view').hidden ||
    new URLSearchParams(location.hash.slice(1)).get('nakyma')!=='results') return;
  const url=new URL(location.href);
  url.hash=resultRoute();
  const draft=resultDraft ? $('#search').value : undefined;
  if(url.href===location.href && history.state?.placementDraft===draft) return;
  const state={...history.state};
  if(resultDraft) state.placementDraft=draft;
  else delete state.placementDraft;
  try { history.replaceState(state,'',url.href); } catch { /* Restricted preview */ }
}
function clearMissingCompetition(){if($("#status").dataset.reason==="missing-competition"){$("#status").hidden=true;delete $("#status").dataset.reason;}}
function missingCompetition(){status('Aiemmin valittua kilpailua ei enää löydy päivitetyistä tiedoista. Kilpailurajaus poistettiin; voit etsiä kilpailua uudelleen.','info');$('#status').dataset.reason='missing-competition';}
function restoreResultRoute(params){
 resultDraft=!params.has('haku') && typeof history.state?.placementDraft==='string';
 const previous=restoringResults;restoringResults=true;
 try{$('#competition-search').value='';for(const id of Object.values(resultUrlFields))document.getElementById(id).value=id==='result-sort'?'newest':'';const selected=params.get('kilpailuvalinta')||'';$('#competition').value=selected;$('#result-style').value=params.get('painimuoto')||'';refreshFilters();$('#result-year').value=params.get('vuosi')||'';refreshFilters();for(const key of ['haku','hakuseura','sarja','jarjestys'])if(params.has(key))document.getElementById(resultUrlFields[key]).value=params.get(key);if(resultDraft)$('#search').value=history.state.placementDraft;if(!$('#result-sort').value)$('#result-sort').value='newest';resultsPage=/^[1-9]\d{0,5}$/.test(params.get('sivu')||'')?Number(params.get('sivu'))-1:0;render(true);if(selected&&!$('#competition').value){$('#competition-search').value='';missingCompetition();}}
 finally{restoringResults=previous;}
}
const defaultPageTitle = "Painija.fi – painijoiden tulokset, ottelut ja kisakalenteri";
const resultsPerPage = 50;
let resultsPage = 0;
let lastResultsPage = 0;

function status(message, kind = "") {
  $("#status").hidden = false;
  $("#status").textContent = message;
  $("#status").dataset.kind = kind;
}
function valid(value) {
  return value && typeof value.title === "string" && value.title.trim() &&
    typeof value.details === "string" && typeof value.fileInfo === "string" &&
    Array.isArray(value.rows) && value.rows.length > 0 &&
    value.rows.every(row => row && Number.isInteger(row.place) && row.place > 0 &&
      ["name", "club", "category", "weight"].every(key =>
        typeof row[key] === "string" && row[key].trim()));
}
function identity(item) {
  return JSON.stringify([item.title, item.details].map(value =>
    value.trim().replace(/\s+/g, " ").toLocaleLowerCase("fi")));
}
function options(select, values, label, display = value => value) {
  const previous = select.value;
  select.replaceChildren(new Option(label, ""));
  [...new Set(values)].sort((a,b) => a.localeCompare(b,"fi"))
    .forEach(value => select.add(new Option(display(value), value)));
  if ([...select.options].some(option => option.value === previous)) {
    select.value = previous;
  }
}
function refresh(selected = "") {
  const select = $("#competition");
  select.replaceChildren(new Option("Kaikki kilpailut", ""));
  competitions.forEach(item => select.add(new Option(
    item.title + (item.details ? " · " + item.details : ""), identity(item)
  )));
  select.value = selected;
  $("#competition-search").value = competitions.find(item => identity(item) === selected)?.title || "";
  refreshFilters();
}
function selectedCompetitions() {
  const selected = $("#competition").value;
  return selected ? competitions.filter(item => identity(item) === selected) : competitions;
}
function refreshFilters() {
  const chosen = competitions.find(item => identity(item) === $("#competition").value);
  $("#competition-report-error").hidden = !chosen || typeof window.PAINI_OPEN_FEEDBACK !== "function";
  if (chosen) $("#competition-search").value = chosen.title + (chosen.details ? " · " + chosen.details : "");
  const allItems = selectedCompetitions();
  const years = chosen ? allItems.map(resultYear) : window.PAINI_UTILS.seasonYears(allItems.map(resultYear));
  options($("#result-year"), years, "Kaikki vuodet");
  // Näytä vuodet uusimmasta vanhimpaan, päivämäärättömät lopussa.
  const yearSelect = $("#result-year");
  [...yearSelect.options].slice(1).sort((a,b) => {
    if (a.value === "Ei päivämäärää") return 1;
    if (b.value === "Ei päivämäärää") return -1;
    return Number(b.value) - Number(a.value);
  }).forEach(option => yearSelect.append(option));
  const items = yearFilteredCompetitions();
  const style = $("#result-style").value;
  const rows = items.flatMap(item => style ? item.rows.filter(row => resultStyle(item, row) === style) : item.rows);
  options($("#club"), rows.map(row => row.club), "Kaikki seurat", window.PAINI_UTILS.clubLabel);
  options($("#category"), rows.map(row => row.category), "Kaikki ikäluokat");
  $("#selection").dataset.single = String(items.length === 1);
  $("#selection").textContent = items.length === 1
      ? "Valittuna: " + items[0].title + (items[0].details ? " · " + items[0].details : "")
      : "Haussa mukana " + items.length + " kilpailua.";
  $("#data-summary").textContent = sharedCompetitions.length + " yhteistä kilpailua, " +
    sharedCompetitions.reduce((sum, item) => sum + item.rows.length, 0).toLocaleString("fi-FI") +
    " kilpailusijoitusta.";
  const sourceLine = $("#source-line");
  sourceLine.replaceChildren();
  if (items.length === 1 && items[0].source) {
    try {
      const url = new URL(items[0].source);
      if (url.protocol === "https:" && url.hostname === "turniereklassisch.ringerdb.de") {
        const link = document.createElement("a");
        link.href = url.href; link.target = "_blank"; link.rel = "noopener noreferrer";
        link.textContent = "Avaa alkuperäinen tulossivu ↗";
        sourceLine.append(link);
      }
    } catch { /* Virheellistä lähdelinkkiä ei näytetä. */ }
  }
  sourceLine.hidden = !sourceLine.childElementCount;
  const partialNote = $("#partial-results-note");
  partialNote.replaceChildren();
  const partialItems = items.filter(item=>partialNotes(item).length);
  partialNote.hidden = !partialItems.length;
  if (items.length === 1 && partialItems.length) {
    const item = items[0];
    partialNote.append(partialBadge(item));
    const text = document.createElement("p");
    text.textContent = "Kilpailussa on puutteellisia tai tarkistettavia tietoja. Alla näkyy, mitä on tuotu ja mitä on jätetty pois. Puuttuvia sijoituksia ei ole päätelty:";
    const list = document.createElement("ul");
    partialNotes(item).forEach(note=>{
      const li = document.createElement("li");
      li.textContent = note.category + (note.weight ? " · " + note.weight + " kg" : "") + " — " + (Number.isInteger(note.included) ? "Tuotuja sijoituksia: " + note.included + "; tuomatta jääneitä osallistujia: " + note.excluded + ". " : "Painoluokka on jätetty pois tuonnista. ") + (note.reason || "Kaikille osallistujille ei löytynyt vahvistettua sijoitusta.");
      list.append(li);
    });
    partialNote.append(text,list);
    const link = originalResultsLink(item); if(link)partialNote.append(link);
  } else if (partialItems.length) {
    partialNote.textContent = "Haussa on mukana " + partialItems.length + " kilpailua, joiden tulokset ovat osittaiset. Näet puuttuvat painoluokat valitsemalla kilpailun.";
  }
  render();
}
let resultSearchIndex=new WeakMap(),competitionSearchIndex=new WeakMap();
function searchDocument(item,row){
 const map=row?resultSearchIndex:competitionSearchIndex,key=row||item;
 if(!map.has(key))map.set(key,window.PAINI_UTILS.prepareCompetitionText(row?[row.name,athleteRecords.get(row.athleteId)?.name||'',row.club,row.category,item.title,item.details].join(' '):item.title+' '+item.details));
 return map.get(key);
}
let resultDraft=false;
function hideResults(){
  resultsPage=lastResultsPage=0;
  $("#results").replaceChildren();
  $("#results").setAttribute("aria-busy","false");
  $("#search-view").classList.add("waiting-search");
  $("#count").textContent=$("#result-range").textContent="";
  $("#empty").hidden=true;
  window.PAINI_MOBILE?.update();
  window.dispatchEvent(new Event("paini-results-rendered"));
  saveResultRoute();
}
function render(keepPage = false) {
  if(!restoringResults)clearMissingCompetition();
  if (keepPage !== true) resultsPage = 0;
  const query = $("#search").value.trim();
  const tokens = searchWords(query.toLocaleLowerCase("fi"),false);
  const style = $("#result-style").value, club = $("#club").value;
  const category = $("#category").value, order = $("#result-sort").value;
  if(resultDraft || !(query || style || club || category || $("#competition").value || $("#result-year").value)){
    hideResults();
    return;
  }
  $("#search-view").classList.remove("waiting-search");
  const matchQuery=window.PAINI_UTILS.compileCompetitionQuery(query);
  const matchedNames = new Map();
  function matchesName(name) {
    if (!matchedNames.has(name)) matchedNames.set(name, matchesSearchWords(searchWords(name), tokens));
    return matchedNames.get(name);
  }
  const fragment = document.createDocumentFragment();
  const entries = [];
  for (const item of yearFilteredCompetitions()) {
    const competitionMatches = tokens.length && matchQuery(searchDocument(item));
    for (const result of item.rows) {
      if (club && result.club !== club || category && result.category !== category) continue;
      if (style && resultStyle(item, result) !== style) continue;
      const canonicalName = athleteRecords.get(result.athleteId)?.name || "";
      if (tokens.length && !competitionMatches && !matchesName(result.name) && !matchesName(canonicalName) &&
          !matchQuery(searchDocument(item,result))) continue;
      entries.push({item, result});
    }
  }
  entries.sort((a,b) => compareResults(a,b,order));
  const count = entries.length;
  lastResultsPage = Math.max(0,Math.ceil(count/resultsPerPage)-1);
  resultsPage = Math.max(0,Math.min(resultsPage,lastResultsPage));
  const first = resultsPage*resultsPerPage;
  const visible = entries.slice(first,first+resultsPerPage);
  $("#result-range").hidden = count === 0;
  $("#result-range").textContent = count ? "Näytetään tulokset " + (first+1) + "–" + (first+visible.length) + " / " + count + ". Haku ja rajaukset koskevat koko aineistoa." : "";
  document.querySelectorAll("#search-view .result-pagination").forEach(el => { el.hidden = count <= resultsPerPage; });
  document.querySelectorAll(".result-page").forEach(el => { el.textContent = "Sivu " + (resultsPage+1) + " / " + (lastResultsPage+1); });
  document.querySelectorAll(".results-prev").forEach(button => { button.disabled = resultsPage === 0; });
  document.querySelectorAll(".results-next").forEach(button => { button.disabled = resultsPage === lastResultsPage; });
  visible.forEach(({item, result}) => {
      const row = document.createElement("tr");
      row.dataset.resultId = result.resultId;
      const cell = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "place " + ({1:"gold",2:"silver",3:"bronze"}[result.place] || "");
      badge.textContent = result.place + ".";
      cell.append(badge); row.append(cell);
      const nameCell = document.createElement("td");
      const nameButton = document.createElement("button");
      nameButton.type = "button";
      nameButton.className = "name-button";
      nameButton.textContent = athleteRecords.get(result.athleteId)?.name || result.name;
      nameButton.dataset.athleteId = result.athleteId || "";
      nameButton.disabled = !registryReady;
      nameButton.dataset.name = normalizePerson(result.name);
      nameButton.dataset.club = normalizePerson(result.club);
      nameButton.setAttribute("aria-label", "Näytä tulokset: " + nameButton.textContent + ", " + window.PAINI_UTILS.clubLabel(result.club));
      nameButton.addEventListener("click", () => openProfile(result.athleteId, nameButton));
      nameCell.append(nameButton); row.append(nameCell);
      [result.club, result.category, result.weight + " kg", item.title, item.details || "–", styleLabel(item, result)]
        .forEach((value,index) => {
          const td = document.createElement("td");
          td.textContent = value; if(index < 5){const original=document.createElement("span");original.translate="no";original.textContent=value;td.replaceChildren(original);} if(index===0&&value.trim())td.replaceChildren(clubLink(value)); if(index === 3 && partialNotes(item).length)td.append(partialBadge(item)); row.append(td);
        });
      labelResultRow(row, "results");
      fragment.append(row);
  });
  $("#results").replaceChildren(fragment);$("#results").setAttribute("aria-busy","false");
  $("#count").textContent = count === 1 ? "1 kilpailusijoitus" : count.toLocaleString("fi-FI") + " kilpailusijoitusta";
  $("#empty").hidden = count > 0;window.dispatchEvent(new Event("paini-results-rendered"));
  window.PAINI_MOBILE?.update();
  if (profileState) renderProfile();
  saveResultRoute();
  // The directory has its own filters and is rendered when its tab is opened.
}
function normalizePerson(value) {
  return value.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("fi");
}
function profileCompetitions() {
  return competitions;
}
function competitionDate(item) {
  const cached = competitionDates.get(item);
  if (cached !== undefined) return cached;
  const match = (item.details || item.title).match(/\b(\d{1,2})[./](\d{1,2})[./](\d{4})\b/);
  if (!match) { competitionDates.set(item, -Infinity); return -Infinity; }
  const day = Number(match[1]), month = Number(match[2]), year = Number(match[3]);
  const timestamp = Date.UTC(year, month - 1, day);
  const date = new Date(timestamp);
  const result = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? timestamp : -Infinity;
  competitionDates.set(item, result);
  return result;
}
function clubLink(name){
 const a=document.createElement('a');a.textContent=window.PAINI_UTILS.clubLabel(name);a.translate='no';a.className='club-link';a.href='#'+new URLSearchParams({seura:window.PAINI_METRICS.norm(name)});return a;
}
document.addEventListener('click',event=>{const a=event.target.closest('a.club-link');if(!a||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;saveResultRoute();try{history.replaceState({...history.state,painiClubReturn:{hash:location.hash,x:scrollX,y:scrollY}},'',location.href);}catch{}});
function setProfileBackLabel(){
  $("#back-to-results").textContent={account:"Takaisin omaan profiiliin",club:"Takaisin seuran profiiliin",clubs:"Takaisin seuroihin",home:"Takaisin etusivulle",competitions:"Takaisin kilpailuihin",bouts:"Takaisin otteluihin"}[profileReturnView]||"← Takaisin hakutuloksiin";
}
function openProfile(athleteId, opener = null, updateUrl = true, focus = true) {
  if (!registryReady) return;
  if(updateUrl)saveResultRoute();
  athleteId = window.PainiRegistry.resolve(sharedData, athleteId);
  if (!athleteId || !athleteRecords.has(athleteId)) return;
  restoreGeneration++;
  if (!profileState) {resultsScroll = {x: window.scrollX, y: window.scrollY};profileReturnView=featureViewNames.find(view=>document.getElementById(view+"-view")&&!document.getElementById(view+"-view").hidden)||(!$("#bouts-view").hidden?"bouts":"results");}
  if (opener) profileOpener = opener;
  setProfileBackLabel();
  clearProfileLinkError();
  profileState = { athleteId, year: "", sort: "newest" };
  $("#wrestler-report-error").hidden = typeof window.PAINI_OPEN_FEEDBACK !== "function";
  if (updateUrl) writeProfileRoute(athleteId);
  featureViewNames.forEach(view=>{const el=document.getElementById(view+"-view");if(el)el.hidden=true;});
  ["home","clubs","calendar","compare","kisat","account"].forEach(view=>document.getElementById("nav-"+view)?.setAttribute("aria-pressed","false"));
  $("#search-view").hidden = true;
  if ($("#bouts-view")) $("#bouts-view").hidden = true;
  $("#nav-bouts")?.setAttribute("aria-pressed", "false");
  $("#nav-results").setAttribute("aria-pressed", "true");
  if(document.getElementById("site-title"))$("#site-title").hidden=false;
  if(document.getElementById("search-intro"))$("#search-intro").hidden=true;
  $("#wrestler-view").hidden = false;
  renderProfile();
  if(focus) $("#wrestler-title").focus();
}
function closeProfile(updateUrl = true) {
  if (updateUrl) writeSectionRoute(profileReturnView);
  const opener = profileOpener;
  showView(profileReturnView,false,false);
  const fallback = profileReturnView === "account" ? $("#account-heading") : profileReturnView === "club" ? $("#club-title") : profileReturnView === "clubs" ? $("#clubs-heading") : profileReturnView === "home" ? $("#home-heading") : profileReturnView === "bouts" ? $("#bouts-heading") : profileReturnView === "calendar" ? $("#calendar-heading") : $("#results-heading");
  const target = opener?.isConnected && !opener.closest("[hidden]") ? opener : fallback;
  target.focus({preventScroll: true});
  const saved = resultsScroll;
  const generation = ++restoreGeneration;
  if (saved) {
    window.scrollTo({left: saved.x, top: saved.y, behavior: "instant"});
    requestAnimationFrame(() => {
      if (!profileState && generation === restoreGeneration)
        window.scrollTo({left: saved.x, top: saved.y, behavior: "instant"});
    });
  }
  profileOpener = null;
}
function renderProfile() {
  if (!profileState) return;
  const athlete = athleteRecords.get(profileState.athleteId);
  const allEntries = [];
  profileCompetitions().forEach(item => item.rows.forEach(result => {
    if (result.athleteId === athlete.id) allEntries.push({ item, result });
  }));
  const yearSelect = $("#wrestler-year");
  options(yearSelect, allEntries.map(e => resultYear(e.item)), "Kaikki vuodet");
  [...yearSelect.options].slice(1).sort((a,b) => {
    if (a.value === "Ei päivämäärää") return 1;
    if (b.value === "Ei päivämäärää") return -1;
    return Number(b.value)-Number(a.value);
  }).forEach(option => yearSelect.append(option));
  yearSelect.value = profileState.year;
  if (yearSelect.selectedIndex < 0) { yearSelect.value = ""; profileState.year = ""; }
  const entries = allEntries.filter(e => !profileState.year || resultYear(e.item) === profileState.year);
  const originalNames = new Set(allEntries.map(e => e.result.name));
  const nameKeys = new Set([...originalNames, athlete.name].map(normalizePerson));
  const alternativesById = new Map();
  profileCompetitions().forEach(item => item.rows.forEach(result => {
    if (result.athleteId !== athlete.id && nameKeys.has(normalizePerson(result.name))) {
      const other = athleteRecords.get(result.athleteId);
      if (other && !other.mergedInto) {
        if (!alternativesById.has(other.id)) alternativesById.set(other.id, { athlete: other, clubs: new Set() });
        alternativesById.get(other.id).clubs.add(result.club);
      }
    }
  }));
  $("#wrestler-sort").value = profileState.sort || "newest";
  entries.sort((a,b) => compareResults(a,b,profileState.sort || "newest") || a.item.title.localeCompare(b.item.title,"fi") || a.result.place-b.result.place);
  $("#wrestler-title").textContent = athlete.name;
  document.title = athlete.name + " – " + (window.PAINI_I18N?.translate("Painijatulokset")||"Painijatulokset");
  $("#wrestler-share-url").value = profileAddress(athlete.id);
  $("#share-status").textContent = "";
  $("#wrestler-id").textContent = athlete.id + " · " + (athlete.status === "reviewed" ? "Ylläpito tarkistanut yhdistämisen" : "Tarkistamaton tulosryhmä");
  $("#wrestler-aliases").textContent = "Nimet lähdetuloksissa: " + [...originalNames].join(", ");
  const clubNames=[...new Set(entries.map(e=>e.result.club))].sort((a,b)=>a.localeCompare(b,'fi'));$('#wrestler-club').replaceChildren(document.createTextNode('Seurat tuloksissa: '));clubNames.forEach((name,index)=>{if(index)$('#wrestler-club').append(document.createTextNode(', '));$('#wrestler-club').append(clubLink(name));});
  $("#wrestler-scope").textContent = (profileState.year ? (profileState.year === "Ei päivämäärää" ? "Tulokset ilman tunnistettua päivämäärää." : "Vuoden " + profileState.year + " tulokset.") : "Kaikkien vuosien tulokset.");
  const summary = $("#wrestler-summary");
  summary.replaceChildren();
  const stats = [
    ["Kilpailuja", new Set(entries.map(entry => identity(entry.item))).size],
    ["Tulosrivejä", entries.length],
    ["1. sijoja", entries.filter(entry => entry.result.place === 1).length],
    ["2. sijoja", entries.filter(entry => entry.result.place === 2).length],
    ["3. sijoja", entries.filter(entry => entry.result.place === 3).length]
  ];
  stats.forEach(([label, number]) => {
    const card = document.createElement("div");
    const term = document.createElement("dt"), value = document.createElement("dd");
    term.textContent = label; value.textContent = String(number);
    card.append(term, value); summary.append(card);
  });
  window.PAINI_CHAMPIONS?.profile(athlete.id);
  renderPlacementChart(entries);
  renderYearlyPlacements(allEntries);
  window.PAINI_FEATURES?.profile(allEntries,athlete.id);
  const tbody = $("#wrestler-results");
  const fragment = document.createDocumentFragment();
  entries.forEach(({item, result}) => {
    const row = document.createElement("tr"), cell = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "place " + ({1:"gold",2:"silver",3:"bronze"}[result.place] || "");
    badge.textContent = result.place + ".";
    cell.append(badge); row.append(cell);
    [item.title, item.details || "–", result.category, result.weight + " kg"].forEach((value,index) => {
      const td = document.createElement("td"); td.textContent = value; {const original=document.createElement("span");original.translate="no";original.textContent=value;td.replaceChildren(original);} if(index === 0 && partialNotes(item).length)td.append(partialBadge(item)); row.append(td);
    });
    const sourceCell = document.createElement("td");
    sourceCell.textContent = "–";
    if (item.source) {
      try {
        const url = new URL(item.source);
        if (url.protocol === "https:" && url.hostname === "turniereklassisch.ringerdb.de") {
          const link = document.createElement("a");
          link.href = url.href; link.target = "_blank"; link.rel = "noopener noreferrer";
          link.textContent = "Tulossivu ↗";
          link.setAttribute("aria-label", "Alkuperäinen tulossivu: " + item.title);
          sourceCell.replaceChildren(link);
        }
      } catch { /* Virheellistä linkkiä ei näytetä. */ }
    }
    row.append(sourceCell);
    const styleCell = document.createElement("td"); styleCell.textContent = styleLabel(item, result); row.append(styleCell);
    labelResultRow(row, "wrestler-results"); fragment.append(row);
  });
  tbody.replaceChildren(fragment);
  $("#wrestler-empty").hidden = entries.length > 0;
  const alternatives = $("#same-name-options");
  alternatives.replaceChildren();
  [...alternativesById.values()].sort((a,b) => a.athlete.name.localeCompare(b.athlete.name,"fi")).forEach(({athlete: other, clubs}) => {
    const button = document.createElement("button");
    button.type = "button"; button.textContent = other.name + " · " + [...clubs].join(", ") + " · " + other.id;
    button.addEventListener("click", () => openProfile(other.id)); alternatives.append(button);
  });
  $("#same-name-clubs").hidden = alternativesById.size === 0;
}

function updatePageTitle(view) {
  const tr=value=>window.PAINI_I18N?.translate(value)||value;
  if(!$('#wrestler-view').hidden){document.title=$('#wrestler-title').textContent+' – '+tr('Painijatulokset');return;}
  if(!document.getElementById('club-view')?.hidden){document.title=$('#club-title').textContent+' – Painija.fi';return;}
  view=view||(['home','results','bouts','clubs','calendar','kisat','account'].find(name=>!document.getElementById(name==='results'?'search-view':name+'-view')?.hidden));
  document.title=tr(({account:'Profiili',results:'Kilpailutulokset',clubs:'Seurat',calendar:'Kisakalenteri',kisat:'Kisat',bouts:'Ottelut'})[view]||'')+(view==='home'||!view?tr(defaultPageTitle):' – Painija.fi');
}
window.addEventListener('paini-language-change',()=>updatePageTitle());
const tabOffsets=Object.create(null);
function showView(view, focus = true, updateUrl = true, fromTab = false) {
  const previous = profileState ? null : !$("#search-view").hidden ? "results" :
    ["bouts",...featureViewNames].find(name=>document.getElementById(name+"-view")?.hidden===false);
  if(previous && previous!==view && updateUrl) tabOffsets[previous]=window.scrollY;
  const targetY=fromTab && previous!==view && Number.isFinite(tabOffsets[view]) ? tabOffsets[view] : 0;
  clearProfileLinkError();
  if(view === "account" && !document.getElementById("account-view")){
    view="home";
    writeSectionRoute(view,true);
  }
  if(view === "compare") view = "home";
  if(view === "competitions") view = "results";
  if(view!=="results")clearMissingCompetition();
  if(featureViewNames.includes(view)&&!document.getElementById(view+"-view"))view="results";
  if (updateUrl) {saveResultRoute();writeSectionRoute(view);}

  profileState = null;
  profileOpener = null;
  $("#wrestler-view").hidden = true;
  $("#search-view").hidden = view !== "results";
  if ($("#bouts-view")) $("#bouts-view").hidden = view !== "bouts";
  $("#nav-bouts")?.setAttribute("aria-pressed", String(view === "bouts"));
  $("#nav-results").setAttribute("aria-pressed", String(view === "results"));
  if(document.getElementById("site-title"))$("#site-title").hidden=view==="home"||view==="calendar"||view==="kisat"||view==="account";
  if(document.getElementById("search-intro"))$("#search-intro").hidden=view!=="results";
  featureViewNames.forEach(name=>{const el=document.getElementById(name+"-view");if(el)el.hidden=view!==name;});
  ["home","clubs","calendar","compare","kisat","account"].forEach(name=>document.getElementById("nav-"+name)?.setAttribute("aria-pressed",String(view===name||name==="clubs"&&view==="club"||name==="account"&&["clubs","club"].includes(view))));
  if(view==='results' && updateUrl)saveResultRoute();
  updatePageTitle(view);
  window.PAINI_FEATURES?.onView(view);window.PAINI_ACCOUNT?.onView(view);
  if (view === "bouts") loadBouts();
  if(view==="calendar")window.PAINI_CALENDAR?.open();else window.PAINI_CALENDAR?.close();
  if (focus) {window.scrollTo({top:targetY,left:0,behavior:"instant"});$(featureViewNames.includes(view)?(view==="club"?"#club-title":"#"+view+"-heading"):view === "bouts" ? "#bouts-heading" : view === "results" ? "#results-heading" : "#competition-heading").focus({preventScroll:true});}
}
function openCompetition(item) {
  resultDraft=false;
  $("#result-style").value = "";
  $("#competition").value = identity(item);
  $("#search").value = "";
  $("#club").value = "";
  $("#category").value = "";
  refreshFilters();
  showView("results");window.dispatchEvent(new CustomEvent("paini-competition-open",{detail:{title:item.title,source:item.source}}));
}
const {searchWords, matchesSearchWords, matchesCompetitionQuery, competitionTier, yearlyPlacements} = window.PAINI_UTILS;
// Searchable competition chooser. Filtering never changes identities or source data.
function competitionPicker({inputId, rootId, listId, panelId, countId, allowAll, choose, changed}) {
  const input = document.getElementById(inputId), root = document.getElementById(rootId);
  const list = document.getElementById(listId), panel = document.getElementById(panelId), count = document.getElementById(countId);
  let choices = [], active = -1;
  function close() {
    panel.hidden = true; active = -1; input.setAttribute("aria-expanded","false");
    input.removeAttribute("aria-activedescendant");
    list.querySelectorAll('[aria-selected="true"]').forEach(option => option.setAttribute("aria-selected","false"));
  }
  function highlight(index) {
    if (!choices.length) return;
    active = (index + choices.length) % choices.length;
    [...list.children].forEach((option,i) => option.setAttribute("aria-selected",String(i === active)));
    const option = list.children[active]; input.setAttribute("aria-activedescendant",option.id);
    option.scrollIntoView({block:"nearest"});
  }
  function select(index) {
    if (index < 0 || index >= choices.length) return;
    const item = choices[index]; close(); choose(item);
  }
  function show() {
    const query = input.value.trim();
    const matches = competitions.filter(item => matchesCompetitionQuery(item.title+" "+item.details,query));
    const tokens = searchWords(query,false);
    const quality = item => {
      const words = searchWords(item.title+" "+item.details);
      return tokens.reduce((score,token) => score + (words.includes(token) ? 3 : words.some(word => word.startsWith(token)) ? 2 : words.some(word => word.includes(token)) ? 1 : 0),0);
    };
    matches.sort((a,b) => quality(b)-quality(a) || competitionDate(b)-competitionDate(a) || a.title.localeCompare(b.title,"fi") || a.details.localeCompare(b.details,"fi"));
    choices = allowAll && !query ? [null,...matches] : matches; active = -1;
    list.replaceChildren(); input.removeAttribute("aria-activedescendant");
    choices.forEach((item,index) => {
      const option = document.createElement("li"); option.id = listId+"-"+index;
      option.setAttribute("role","option"); option.setAttribute("aria-selected","false");
      const title = document.createElement("strong"); title.textContent = item?.title || "Kaikki kilpailut"; if(item)title.translate="no"; option.append(title);
      const details = document.createElement("span"); details.textContent = item ? item.details : "Poista kilpailurajaus"; if(item)details.translate="no"; option.append(details);
      option.addEventListener("mousedown",event => event.preventDefault());
      option.addEventListener("click",() => select(index)); list.append(option);
    });
    count.textContent = matches.length ? matches.length+" sopivaa kilpailua. Valitse kilpailu tai käytä nuolinäppäimiä ja Enteriä." : "Kilpailuja ei löytynyt. Kokeile lyhyempää hakua tai pelkkää paikkakuntaa.";
    panel.hidden = false; input.setAttribute("aria-expanded","true");
  }
  input.addEventListener("input",() => { if (changed) changed(); show(); });
  input.addEventListener("focus",show);
  input.addEventListener("click",() => { if (panel.hidden) show(); });
  input.addEventListener("keydown",event => {
    if (event.key === "Escape") { event.preventDefault(); close(); }
    else if (event.key === "Tab") close();
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault(); if (panel.hidden) show();
      highlight(active === -1 ? (event.key === "ArrowDown" ? 0 : choices.length-1) : active+(event.key === "ArrowDown" ? 1 : -1));
    } else if (event.key === "Enter" && !panel.hidden) { event.preventDefault(); select(active < 0 ? 0 : active); }
  });
  document.addEventListener("pointerdown",event => { if (!root.contains(event.target)) close(); });
  document.addEventListener("focusin",event => { if (!root.contains(event.target)) close(); });
  return {close};
}
const resultCompetitionPicker = competitionPicker({
  inputId:"competition-search",rootId:"competition-picker",listId:"competition-suggestions",panelId:"competition-suggestion-panel",countId:"competition-suggestion-count",allowAll:true,
  changed:() => { if ($("#competition").value) { $("#competition").value=""; refreshFilters(); } },
  choose:item => {
    resultDraft=false;
    $("#competition").value = item ? identity(item) : "";
    $("#competition-search").value = item ? item.title+" · "+item.details : "";
    refreshFilters();
  }
});


document.querySelectorAll(".results-prev").forEach(button => button.addEventListener("click", () => {
  if (resultsPage === 0) return;
  resultsPage--; render(true); $("#results-heading").focus();
}));
document.querySelectorAll(".results-next").forEach(button => button.addEventListener("click", () => {
  if (resultsPage >= lastResultsPage) return;
  resultsPage++; render(true); $("#results-heading").focus();
}));
$("#reset-filters").addEventListener("click", () => {
  resultDraft=false;
  ["competition", "search", "club", "category", "result-style", "result-year"].forEach(id => {
    document.getElementById(id).value = "";
  });
  $("#result-sort").value = "newest";
  $("#competition-search").value = "";
  resultCompetitionPicker.close();
  refreshFilters();
  $("#search").focus({preventScroll:true});
});
$("#competition").addEventListener("change", refreshFilters);
$("#result-style").addEventListener("change", refreshFilters);
$("#result-year").addEventListener("change", refreshFilters);
$("#result-sort").addEventListener("change", render);
function runSearch(){
  resultDraft=false;
  render();
  $("#search").dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"}));
}
$("#search").addEventListener("input",()=>{
  resultDraft=true;
  hideResults();
});
$("#search").addEventListener("paini-search",runSearch);
$("#run-search").addEventListener("click",runSearch);
$("#search-view").addEventListener("keydown",event=>{
  if(event.target.id==="search" && event.key==="Enter" && !event.defaultPrevented && !event.isComposing && event.keyCode!==229){
    event.preventDefault();
    runSearch();
  }
});
$("#result-filters").addEventListener("change",event=>{
  if(event.target.matches("select"))resultDraft=false;
},true);
$("#club").addEventListener("change", render);
$("#category").addEventListener("change", render);
["home","clubs","calendar","compare","kisat","account"].forEach(view=>document.getElementById("nav-"+view)?.addEventListener("click",()=>showView(view,true,true,true)));
$("#nav-results").addEventListener("click", () => showView("results",true,true,true));
$('#nav-bouts')?.addEventListener('click',()=>showView('bouts',true,true,true));
$('#bouts-view')?.addEventListener('click',event=>{if(event.target.closest('#bouts-retry'))loadBouts();});
if ($('#nav-bouts')) $('#nav-bouts').disabled = !sharedReady || !registryReady;
$("#back-to-results").addEventListener("click", closeProfile);
refresh();
if (sharedReady && !registryReady) status("Painijarekisteri ei latautunut. Tulokset näkyvät, mutta nimilinkit ovat poissa käytöstä. Päivitä sivu.", "error");
if (!sharedReady) status("Kilpailuaineisto ei latautunut. Päivitä sivu tai kokeile myöhemmin uudelleen.", "error");

function labelResultRow(row, bodyId) {
  const headers = document.getElementById(bodyId).closest("table").querySelectorAll("thead th");
  Array.from(row.cells).forEach((cell, index) => {
    cell.dataset.label = headers[index].textContent;
  });
}

function resultYear(item) {
  const date = competitionDate(item);
  return Number.isFinite(date) ? String(new Date(date).getUTCFullYear()) : "Ei päivämäärää";
}
function yearFilteredCompetitions() {
  const year = $("#result-year").value;
  return selectedCompetitions().filter(item => !year || resultYear(item) === year);
}
function compareResults(a, b, order) {
  if (order === "importance") { const difference = competitionTier(a.item.title)-competitionTier(b.item.title); if(difference) return difference; }
  if (order === "place" && a.result.place !== b.result.place) return a.result.place - b.result.place;
  const left = competitionDate(a.item), right = competitionDate(b.item);
  if (left !== right) {
    if (!Number.isFinite(left)) return 1;
    if (!Number.isFinite(right)) return -1;
    return order === "oldest" ? left - right : right - left;
  }
  // Samana päivänä säilytetään lähdeaineiston sarjajärjestys.
  return 0;
}

function resultStyle(item, row) {
  return window.PAINI_UTILS.resultStyle(item,row);
}
function styleLabel(item, row) {
  return {greco:"Kreikkalais-roomalainen", freestyle:"Vapaapaini", women:"Naispaini", unknown:"Ei vahvistettu"}[resultStyle(item, row)];
}
// Stable share links use the site's own ID; source names and clubs stay out of the URL.
function profileAddress(athleteId) {
  // A file opened on the maintainer's Mac should still produce a public share link.
  const address = new URL(location.protocol === "file:" ? "https://oisparamia-sys.github.io/painijasivusto/" : location.href);
  address.search = "";
  address.hash = new URLSearchParams({painija:athleteId}).toString();
  return address.href;
}
function writeSectionRoute(view,replace=false){
  const address=new URL(location.href),custom=view==='calendar'?window.PAINI_CALENDAR?.hashFor():window.PAINI_FEATURES?.hashFor(view);
  address.hash=custom||(view==='results'?resultRoute():view==='home'?'':new URLSearchParams({nakyma:view}).toString());
  if(address.href!==location.href)try{history[replace?'replaceState':'pushState'](null,'',address.href);}catch{}
}
function writeProfileRoute(athleteId, replace = false) {
  const address = new URL(location.href);
  if (!athleteId && !new URLSearchParams(address.hash.slice(1)).has("painija")) return;
  address.hash = athleteId ? new URLSearchParams({painija:athleteId}).toString() : "";
  if (address.href === location.href) return;
  try { history[replace ? "replaceState" : "pushState"](null,"",address.href); }
  catch { /* A restricted local preview can still display the shareable address. */ }
}
function clearProfileLinkError() {
  if ($("#status").dataset.reason === "profile-link") {
    $("#status").hidden = true; $("#status").textContent = ""; delete $("#status").dataset.reason;
  }
}
function routeProfileFromUrl() {
  const params = new URLSearchParams(location.hash.slice(1));
  if (!params.has("painija") && params.has("kilpailu")) {
    const key=params.get("kilpailu"),canonical=value=>String(value||"").replace(/index(?:FIN|ENG)?\.htm$/,"index.htm").replace(/\/$/,"");
    const item = competitions.find(c => identity(c)===key||c.source===key||canonical(c.source)===canonical(key));
    // Open a link from an error report, then remove the route so later filter
    // changes do not leave a misleading competition link in the address bar.
    history.replaceState(history.state, "", location.pathname + location.search);
    if (item) { clearProfileLinkError(); openCompetition(item); }
    else {
      showView("results",false,false);
      status("Linkin kilpailua ei löytynyt. Voit etsiä sitä kilpailun nimellä.","error");
      $("#status").dataset.reason = "profile-link";
    }
    return;
  }
  if (!params.has("painija")) {
    clearProfileLinkError();
    if(params.has('seura')){if(!window.PAINI_FEATURES.openClubFromRoute(params))showView('clubs',false,false);return;}
    const view=params.get('nakyma');if(view&&!['results','competitions','bouts',...featureViewNames].includes(view)){showView('home',false,false);status('Osoitetta ei tunnistettu. Voit palata etusivulle.','error');return;}if(view==='results')restoreResultRoute(params);showView(['results','competitions','bouts',...featureViewNames].includes(view)?view:document.getElementById('home-view')?'home':'results',false,false);return;
  }
  if (!registryReady) return;
  const requested = params.get("painija");
  const resolved = /^painija-\d{6,}$/.test(requested) ? window.PainiRegistry.resolve(sharedData,requested) : null;
  const person = athleteRecords.get(resolved);
  if (!person || person.mergedInto) {
    showView("results",false,false);
    status("Linkin painijatunnusta ei löytynyt tästä aineistosta. Voit etsiä painijaa nimellä tai avata toisen linkin.","error");
    $("#status").dataset.reason = "profile-link"; return;
  }
  if (profileState?.athleteId !== resolved) openProfile(resolved,null,false);
  clearProfileLinkError();
  if (resolved !== requested) writeProfileRoute(resolved,true);
}
$("#copy-wrestler-link").addEventListener("click",async () => {
  if (!profileState) return;
  const athleteId = profileState.athleteId;
  const address = profileAddress(athleteId);
  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(address);
    if (profileState?.athleteId !== athleteId) return;
    $("#share-status").textContent = "Painijan linkki kopioitu. Voit liittää sen viestiin.";
  } catch {
    if (profileState?.athleteId !== athleteId) return;
    const input = $("#wrestler-share-url"); input.focus(); input.select();
    $("#share-status").textContent = "Kopioi valittu osoite käsin ja liitä se viestiin.";
  }
});
window.addEventListener("popstate",event=>{
 const leaving=!!profileState;routeProfileFromUrl();
 const fromClub=event.state?.painiClubReturn;if(fromClub?.hash===location.hash&&Number.isFinite(fromClub.y)&&Number.isFinite(fromClub.x))requestAnimationFrame(()=>scrollTo({left:fromClub.x,top:fromClub.y,behavior:'instant'}));
 if(leaving&&!profileState&&resultsScroll){const saved=resultsScroll;window.scrollTo({left:saved.x,top:saved.y,behavior:'instant'});requestAnimationFrame(()=>{if(!profileState)window.scrollTo({left:saved.x,top:saved.y,behavior:'instant'});});}
});
window.addEventListener("hashchange",routeProfileFromUrl);
window.PAINI_FEATURES.init({data:sharedData,showView,openProfile,openCompetition,date:competitionDate,year:resultYear,search:()=>{resultDraft=false;refreshFilters();},style:resultStyle});
if(typeof window.PAINI_PENDING_SEARCH === "string"){$("#search").value=window.PAINI_PENDING_SEARCH;refreshFilters();if(window.PAINI_PENDING_HOME_FILTERS){$('#result-year').value=window.PAINI_PENDING_HOME_FILTERS.year;$('#result-style').value=window.PAINI_PENDING_HOME_FILTERS.style;refreshFilters();delete window.PAINI_PENDING_HOME_FILTERS;}delete window.PAINI_PENDING_SEARCH;}
routeProfileFromUrl();
if(window.PAINI_PENDING_COMPETITION){const item=competitions.find(c=>c.source===window.PAINI_PENDING_COMPETITION);delete window.PAINI_PENDING_COMPETITION;if(item)openCompetition(item);}

$("#wrestler-report-error").addEventListener("click", event => {
  if (!profileState || typeof window.PAINI_OPEN_FEEDBACK !== "function") return;
  const person = athleteRecords.get(profileState.athleteId);
  window.PAINI_OPEN_FEEDBACK({label:"Painija: " + person.name + " (" + person.id + ")", url:profileAddress(person.id)}, event.currentTarget);
});
$("#competition-report-error").addEventListener("click", event => {
  const item = competitions.find(c => identity(c) === $("#competition").value);
  if (!item || typeof window.PAINI_OPEN_FEEDBACK !== "function") return;
  const address = new URL(profileAddress(""));
  address.hash = new URLSearchParams({kilpailu:identity(item)}).toString();
  window.PAINI_OPEN_FEEDBACK({label:"Kilpailu: " + item.title + " · " + item.details, url:address.href}, event.currentTarget);
});
window.addEventListener("paini-feedback-ready", () => {
  $("#competition-report-error").hidden = !$("#competition").value;
  $("#wrestler-report-error").hidden = !profileState;
});

function renderYearlyPlacements(entries) {
  const years = yearlyPlacements(entries, resultYear);
  const max = Math.max(1, ...years.map(row => row.total));
  const bars = $("#yearly-bars"), body = $("#yearly-rows");
  bars.replaceChildren(); body.replaceChildren();
  for (const row of years) {
    const line=document.createElement("div"); line.className="yearly-line";
    const year=document.createElement("span"); year.textContent=row.year;
    const track=document.createElement("div"); track.className="yearly-track";
    row.counts.forEach((count,index)=>{const segment=document.createElement("span");segment.className="yearly-segment yearly-place-"+index;segment.style.width=(count/max*100)+"%";track.append(segment);});
    const total=document.createElement("strong");total.textContent=row.total;
    line.append(year,track,total);bars.append(line);
    const tr=document.createElement("tr");
    [row.year,...row.counts,row.total].forEach((value,index)=>{const cell=document.createElement(index?"td":"th");if(!index)cell.scope="row";cell.textContent=value;tr.append(cell);});body.append(tr);
  }
}
$("#wrestler-sort").addEventListener("change",()=>{if(profileState){profileState.sort=$("#wrestler-sort").value;renderProfile();}});

function renderPlacementChart(entries) {
  const labels = ["Voitot (1. sija)", "2. sija", "3. sija", "Muut sijoitukset"];
  const colors = ["#b58113", "#64748b", "#b86a38", "#2456aa"];
  const counts = [0, 0, 0, 0];
  entries.forEach(({result}) => counts[Math.min(result.place, 4)-1]++);
  const total = entries.length;
  const ring = $("#placement-ring");
  const legend = $("#placement-legend");
  legend.replaceChildren();
  $("#placement-total").textContent = String(total);
  $("#placement-empty").hidden = total > 0;
  ring.hidden = total === 0;
  legend.hidden = total === 0;
  let angle = 0;
  const segments = [];
  const descriptions = [];
  counts.forEach((count, index) => {
    const percent = total ? count/total*100 : 0;
    const formatted = new Intl.NumberFormat("fi-FI", {maximumFractionDigits: 1}).format(percent);
    if (count) {
      segments.push(colors[index] + " " + angle + "% " + (angle+percent) + "%");
      angle += percent;
    }
    const li = document.createElement("li");
    const swatch = document.createElement("span");
    swatch.className = "placement-swatch";
    swatch.style.backgroundColor = colors[index];
    swatch.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    text.textContent = labels[index] + ": " + count + " (" + formatted + " %)";
    li.append(swatch, text); legend.append(li);
    descriptions.push(text.textContent);
  });
  ring.style.background = total ? "conic-gradient(" + segments.join(", ") + ")" : "none";
  ring.setAttribute("aria-label", total + " tulosta. " + descriptions.join(". "));
}

$("#wrestler-year").addEventListener("change", () => {
  if (!profileState) return;
  profileState.year = $("#wrestler-year").value;
  renderProfile();
});

function partialNotes(item) {
  return Array.isArray(item.importNotes) ? item.importNotes.filter(note=>note && typeof note.category === "string" && typeof note.weight === "string") : [];
}
function partialBadge(item) {
  const badge=document.createElement("span");badge.className="partial-results-badge";badge.textContent="Tulokset osittaiset";
  badge.setAttribute("title", "Kilpailusta puuttuvat: " + partialNotes(item).map(n=>n.category+(n.weight?" "+n.weight+" kg":"")).join(", "));
  return badge;
}
function originalResultsLink(item) {
  try {
    const url=new URL(item.source);if(url.protocol!=="https:"||url.hostname!=="turniereklassisch.ringerdb.de")return null;
    const a=document.createElement("a");a.href=url.href;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Katso alkuperäinen tulossivu ↗";return a;
  }catch{return null;}
}

// One refresh in this tab may restore UI selections; shared profile links stay independent.
const refreshResultFields = ["competition", "competition-search", "result-style", "result-year", "result-sort", "search", "club", "category"];
window.PAINI_PAGE_STATE = Object.freeze({
  busy:()=>boutsBusy,
  needsScrollReset:()=>resetRestoreScroll,
  snapshot:()=>({data:sharedData,coverage:window.PAINI_COVERAGE,bouts:window.PAINI_BOUTS?.snapshot()||null}),
  validate(bundle){
    window.PainiRegistry.validate(bundle.data);
    if(!bundle.data.competitions.every(valid)||new Set(bundle.data.competitions.map(identity)).size!==bundle.data.competitions.length)throw Error("Tulosaineisto ei kelpaa");
    if(bundle.bouts)window.PAINI_BOUTS.validate(bundle.data,window.PainiRegistry,bundle.bouts);
  },
  update(bundle){
    this.validate(bundle);
    resultSearchIndex=new WeakMap();competitionSearchIndex=new WeakMap();
    sharedData=bundle.data;window.PAINI_SHARED_DATA=sharedData;window.PAINI_COVERAGE=bundle.coverage;
    sharedCompetitions=sharedData.competitions;competitions=[...sharedCompetitions];
    athleteRecords.clear();for(const person of sharedData.athleteRegistry.athletes)athleteRecords.set(person.id,person);
    if(window.PAINI_BOUTS){window.PAINI_BOUTS.reset(bundle.bouts);boutsLoading=null;}
    const prior=restoringResults;restoringResults=true;try{refresh();window.PAINI_FEATURES.update(bundle);warmSearchIndex();}finally{restoringResults=prior;}
  },
  capture() {
    const view = featureViewNames.find(name=>document.getElementById(name+"-view")&&!document.getElementById(name+"-view").hidden)||(!$("#bouts-view").hidden ? "bouts" : "results");
    return {resultDraft,tabOffsets:{...tabOffsets},focusId:document.activeElement?.id||null,focusResultId:document.activeElement?.closest('[data-result-id]')?.dataset.resultId||null,view:profileState?"profile":view,profile:profileState?{...profileState}:null,returnView:profileReturnView,returnScroll:resultsScroll,champions:window.PAINI_CHAMPIONS?.capture(),details:[...document.querySelectorAll("details")].map(el=>el.open),calendar:window.PAINI_CALENDAR?.capture(),features:window.PAINI_FEATURES?.capture(),bouts:pendingBoutsState || window.PAINI_BOUTS?.getState(), results:Object.fromEntries(refreshResultFields.map(id=>[id,document.getElementById(id).value])), page:resultsPage,
      competitionSource:competitions.find(item=>identity(item)===$("#competition").value)?.source};
  },
  async restore(state) {
    if (!state || !["results", "competitions", "bouts","profile",...featureViewNames].includes(state.view)) return false;
    const prior=restoringResults;restoringResults=true;resetRestoreScroll=false;try{
    const saved = state.results || {};
    const set = id => {
      const value=saved[id],element=document.getElementById(id);
      if (typeof value === "string") element.value=value;
    };
    ["competition", "result-style", "result-year"].forEach(set);
    let competitionGone=!!saved.competition&&!competitions.some(item=>identity(item)===saved.competition);
    if(state.competitionSource){const selected=competitions.find(item=>item.source===state.competitionSource);competitionGone=!selected;if(selected)$("#competition").value=identity(selected);}
    refreshFilters();
    ["result-sort", "search", "club", "category"].forEach(set);
    if(competitionGone)$('#competition-search').value='';else if(!$('#competition').value)set('competition-search');
    resultDraft=state.resultDraft===true;
    Object.assign(tabOffsets,state.tabOffsets);
    resultsPage=Number.isSafeInteger(state.page)&&state.page>=0?state.page:0;render(true);
    pendingBoutsState=state.bouts || null;
    const clubFound=window.PAINI_FEATURES?.restore(state.features,state.view==='club');window.PAINI_CALENDAR?.restore(state.calendar);
    if(state.view === "profile" && state.profile){
      const id=window.PainiRegistry.resolve(sharedData,state.profile.athleteId);
      if(!id||!athleteRecords.has(id))return false;
      openProfile(id,null,false,false);profileState={...state.profile,athleteId:id};profileReturnView=state.returnView||"results";resultsScroll=state.returnScroll;setProfileBackLabel();renderProfile();
    }else showView(state.view==='club'&&clubFound===false?'clubs':state.view,false,false);
    if(competitionGone&&state.view==='results')missingCompetition();
    resetRestoreScroll=state.view==='club'&&clubFound===false||competitionGone&&state.view==='results';
    const ready=state.view === "bouts" ? await loadBouts() : true;
    window.PAINI_CHAMPIONS?.restore(state.champions);
    const focus=(state.focusId&&document.getElementById(state.focusId))||(state.focusResultId&&document.querySelector('[data-result-id="'+CSS.escape(state.focusResultId)+'"] .name-button'));if(resetRestoreScroll){const notice=state.view==='club'?$('#club-unavailable'):$('#status');notice.tabIndex=-1;notice.focus({preventScroll:true});}else if(focus&&!focus.closest('[hidden]'))focus.focus({preventScroll:true});
    if(Array.isArray(state.details))document.querySelectorAll("details").forEach((el,i)=>{if(typeof state.details[i]==='boolean')el.open=state.details[i];});
    return ready;
    }finally{restoringResults=prior;if(!restoringResults)saveResultRoute();}
  }
});

// Prepare searchable text in short idle slices, never ahead of navigation/input.
function warmSearchIndex(){
 const owner=sharedData,entries=competitions.flatMap(item=>item.rows.map(row=>({item,row})));let cursor=0;
 const schedule=fn=>window.requestIdleCallback?window.requestIdleCallback(fn,{timeout:1000}):setTimeout(()=>fn({timeRemaining:()=>5}),32);
 function step(deadline){if(owner!==sharedData)return;let count=0;while(cursor<entries.length&&count++<50&&deadline.timeRemaining()>1){const {item,row}=entries[cursor++];searchDocument(item,row);}if(cursor<entries.length)schedule(step);}
 schedule(step);
}
warmSearchIndex();
