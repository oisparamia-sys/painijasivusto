"use strict";
(function(root){
// Approximate matching filters visible results only; it never changes athlete identities.
function searchWords(value,includeJoined=true) {
  const text=value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("fi");
  const words=text.match(/[\p{L}\p{N}]+/gu)||[];
  // Index both parts and the joined spelling of a hyphenated name.
  const joined=(text.match(/\p{L}+(?:[-\u2010\u2011\u2012\u2013\u2014\u2212]\p{L}+)+/gu)||[]).map(word=>word.replace(/[^\p{L}]/gu,''));
  return [...new Set([...words,...(includeJoined?joined:[])])];
}
function wordDistance(a,b,limit) {
  const cap=limit+1;
  if(a===b)return 0;
  if(Math.abs(a.length-b.length)>limit)return cap;
  // Only distances up to the accepted threshold matter. Three bounded rows
  // retain adjacent transpositions without allocating a full edit matrix.
  let older=new Uint8Array(b.length+1),previous=new Uint8Array(b.length+1),current=new Uint8Array(b.length+1);
  older.fill(cap);previous.fill(cap);for(let j=0;j<=Math.min(b.length,limit);j++)previous[j]=j;
  for(let i=1;i<=a.length;i++){
    current.fill(cap);current[0]=i<=limit?i:cap;let minimum=current[0];
    for(let j=Math.max(1,i-limit);j<=Math.min(b.length,i+limit);j++){
      let cost=Math.min(cap,previous[j]+1,current[j-1]+1,previous[j-1]+(a[i-1]===b[j-1]?0:1));
      if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])cost=Math.min(cost,older[j-2]+1);
      current[j]=cost;minimum=Math.min(minimum,cost);
    }
    if(minimum>limit)return cap;
    const reuse=older;older=previous;previous=current;current=reuse;
  }
  return previous[b.length];
}

function prepareCompetitionText(text){
 return {text,words:searchWords(text)};
}
function compileCompetitionQuery(query){
  const datePattern = /(?<![\p{L}\p{N}./])(\d{1,2})(?:\.?\s*[-–]\s*(\d{1,2}))?[./](\d{1,2})(?:[./](\d{4}))?(?:[./](?=\s|$))?(?![\p{L}\p{N}./])/gu;
  const span = match => {
    const day = Number(match[1]), endDay = Number(match[2] || match[1]);
    const month = Number(match[3]), year = match[4] ? Number(match[4]) : null;
    // An unspecified year permits February 29; the actual event year must
    // still validate independently before it can match.
    const validationYear = year ?? 2000;
    const timestamp = day => {
      const value = Date.UTC(validationYear, month - 1, day), date = new Date(value);
      return date.getUTCFullYear() === validationYear && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? value : null;
    };
    const start = timestamp(day), end = timestamp(endDay);
    return start !== null && end !== null && start <= end ? {start:day,end:endDay,month,year} : null;
  };
  const requestedDates=[...query.matchAll(datePattern)].map(span);
  const tokens=searchWords(query.replace(datePattern,' '),false);
  const wordsCache=new Map();
  return prepared=>{
    if(requestedDates.length){const actualDates=[...prepared.text.matchAll(datePattern)].map(span).filter(Boolean);
      if(!requestedDates.every(wanted=>wanted&&actualDates.some(actual=>actual.month===wanted.month&&(wanted.year===null||actual.year===wanted.year)&&actual.start<=wanted.start&&actual.end>=wanted.end)))return false;
    }
    return tokens.every(token=>prepared.words.some(word=>{
      const key=token+'|'+word;if(!wordsCache.has(key))wordsCache.set(key,matchesSearchWords([word],[token]));return wordsCache.get(key);
    }));
  };
}
function matchesCompetitionQuery(text,query){return compileCompetitionQuery(query)(prepareCompetitionText(text));}
function matchesSearchWords(words, tokens) {
  return tokens.every(token => words.some(word => {
    if (/\d/u.test(token)) return word.startsWith(token);
    if (word.includes(token)) return true;
    if (token.length < 3 || /\d/u.test(token) || /\d/u.test(word)) return false;
    const tolerance = token.length >= 7 ? 2 : 1;
    const phonetic = value => value.replace(/ee/g, 'ii').replace(/c(?=[aou])/g, 'k');
    if (token.length >= 4 && phonetic(token) === phonetic(word)) return true;
    return Math.abs(word.length-token.length) <= tolerance && wordDistance(token,word,tolerance) <= tolerance;
  }));
}

function searchScore(words,tokens){
 return tokens.reduce((score,token)=>score+Math.min(...words.map(word=>word===token?0:word.startsWith(token)?1:word.includes(token)?2:4)),0);
}
const categoryStyleCache=new Map();
function categoryStyle(code,category=''){
 const key=String(code)+'\0'+String(category);if(categoryStyleCache.has(key))return categoryStyleCache.get(key);
 const value=deriveCategoryStyle(code,category);if(categoryStyleCache.size>=4096)categoryStyleCache.clear();categoryStyleCache.set(key,value);return value;
}
function deriveCategoryStyle(code,category='') {
  const base=['greco','freestyle','women'].includes(code)?code:'unknown';
  const label=String(category).normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('fi');
  if(base==='greco'||/\b(?:gr|kr)\b|greco|kreikkalais|kr\.room/u.test(label))return 'greco';
  if(base==='women')return 'women';
  // Mixed divisions remain mixed/freestyle; names of athletes are never used.
  if(/\b(?:pojat|poikien|miehet|miesten|boys|men|herrar|pojkar|mixed)\b/u.test(label))return base;
  if(/\bww(?=\d|\b)|\b(?:naiset|naisten|naispaini|women|woman|female|damer|kvinnor)\b/u.test(label))return 'women';
  return base==='freestyle'&&/tytot|tyttojen|\b(?:girls|flickor)\b/u.test(label)?'women':base;
}
function resultStyle(item,row){return categoryStyle(item.categoryStyles?.[row.category],row.category);}
function competitionTier(title) {
  const text = searchWords(title).join(' ');
  if (/(^| )kll( |$)/u.test(text) || text.includes('koululiikuntaliiton')) return 1;
  if (/(^| )(sm|suomenmestaruus\p{L}*|suomen mestaruus\p{L}*)( |$)/u.test(text)) return 0;
  if (/(^| )am( |$)/u.test(text) || /(alue|piirin) mestaruus/u.test(text) || /(?:alue|piirin|piiri)mestaruus/u.test(text)) return 2;
  return 3;
}
function yearlyPlacements(entries, yearOf) {
  const years = new Map();
  for (const entry of entries) {
    const year = yearOf(entry.item), place = entry.result.place;
    if (!Number.isInteger(place) || place < 1) continue;
    if (!years.has(year)) years.set(year, {year, counts:[0,0,0,0], total:0});
    const row = years.get(year); row.counts[Math.min(place,4)-1]++; row.total++;
  }
  return [...years.values()].sort((a,b) => /^\d{4}$/.test(a.year) ? (/^\d{4}$/.test(b.year) ? Number(a.year)-Number(b.year) : -1) : 1);
}

// Results may arrive later than the calendar. Do not invent competition rows.
function finlandYear(now=new Date()){
  return Number(new Intl.DateTimeFormat('fi-FI',{year:'numeric',timeZone:'Europe/Helsinki'}).format(now));
}
function seasonYears(values=[],now=new Date()){
  const end=Math.max(2027,finlandYear(now));
  const years=new Set(Array.from(values,String));
  for(let y=2020;y<=end;y++)years.add(String(y));
  return [...years].sort((a,b)=>a===b?0:a==='Ei päivämäärää'?1:b==='Ei päivämäärää'?-1:Number(b)-Number(a));
}
// Keep original source values for filtering and profile links.
function clubLabel(value) {
  const name = (value || '').replace(/\s*\(\s*\)\s*$/, '').trim();
  if (name === '-?') return 'Seura tuntematon';
  return name.replace(/\([A-Z]{3}$/, '$&)');
}

const api={clubLabel,finlandYear,seasonYears,categoryStyle,resultStyle,searchScore,prepareCompetitionText,compileCompetitionQuery,searchWords,matchesSearchWords,matchesCompetitionQuery,competitionTier,yearlyPlacements};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else root.PAINI_UTILS=api;
})(typeof window!=="undefined"?window:globalThis);
