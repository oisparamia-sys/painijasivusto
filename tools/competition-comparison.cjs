'use strict';
const Q=require('./review-core.cjs'),U=require('../site-utils.js');
// Compare the same effective division codes that the public exporter uses.
// This does not rewrite the approved source metadata or any athlete identity.
function styles(item){return Object.fromEntries([...new Set([...Object.keys(item.categoryStyles||{}),...item.rows.map(r=>r.category)])].map(category=>[category,U.categoryStyle(item.categoryStyles?.[category],category)]));}
function countryClub(value){return String(value).replace(/\s+\(([A-Za-z]{3})\)$/,' $1');}
function entryName(value){return String(value).replace(/\(([1-9]\d*)\)$/,'$1');}
function sourceEquivalent(before,after){
 if(!before||!after||!Array.isArray(before.rows)||!Array.isArray(after.rows))return false;
 const rowView=({resultId,athleteId,...row})=>({...row,name:entryName(row.name),club:countryClub(row.club)});
 const original=new Map(before.rows.map(r=>[r.resultId,r]));
 for(const row of after.rows){if(row.resultId!==undefined){const old=original.get(row.resultId);if(!old||row.athleteId!==undefined&&row.athleteId!==old.athleteId||Q.hash(rowView(row))!==Q.hash(rowView(old)))return false;}else if(row.athleteId!==undefined)return false;}
 function view(c){return {...c,categoryStyles:styles(c),rows:c.rows.map(rowView).sort((a,b)=>Q.hash(a).localeCompare(Q.hash(b)))};}
 // Every other source field remains significant (including textSource,
 // styleSources, importNotes, multiplicity and all row text except the terminal country/entry-marker parentheses).
 return Q.hash(view(before))===Q.hash(view(after));
}
module.exports={styles,countryClub,entryName,sourceEquivalent};
