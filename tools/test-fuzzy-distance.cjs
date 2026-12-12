'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),U=require('../site-utils.js');
// Independent, unbounded reference for the original optimal-string-alignment
// behaviour. The production implementation uses a threshold-limited band.
function referenceDistance(a,b){const d=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));for(let i=0;i<=a.length;i++)d[i][0]=i;for(let j=0;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);}return d[a.length][b.length];}
function reference(word,token){if(/\d/u.test(token))return word.startsWith(token);if(word.includes(token))return true;if(token.length<3||/\d/u.test(word))return false;const phonetic=v=>v.replace(/ee/g,'ii').replace(/c(?=[aou])/g,'k');return token.length>=4&&phonetic(token)===phonetic(word)||Math.abs(word.length-token.length)<=(token.length>=7?2:1)&&referenceDistance(token,word)<=(token.length>=7?2:1);}
test('bounded fuzzy matching agrees with the full reference for every short three-letter-alphabet word',()=>{
 let layer=[''],words=[];for(let length=1;length<=5;length++){layer=layer.flatMap(s=>['a','b','c'].map(c=>s+c));words.push(...layer);}for(const token of words)for(const word of words)assert.equal(U.matchesSearchWords([word],[token]),reference(word,token),word+' / '+token);
});
test('two-edit matching retains long names, insertions, deletions, substitutions and adjacent transpositions',()=>{
 let seed=8123;const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;},letters='abcdefghijklmnopqrstuvwxyz';
 for(let i=0;i<1800;i++){const token=Array.from({length:7+random(9)},()=>letters[random(letters.length)]).join('');let word=token;for(let edit=0;edit<i%4;edit++){const at=random(word.length);switch(random(4)){case 0:word=word.slice(0,at)+word.slice(at+1);break;case 1:word=word.slice(0,at)+letters[random(26)]+word.slice(at);break;case 2:word=word.slice(0,at)+letters[random(26)]+word.slice(at+1);break;default:if(at+1<word.length)word=word.slice(0,at)+word[at+1]+word[at]+word.slice(at+2);}}assert.equal(U.matchesSearchWords([word],[token]),reference(word,token),word+' / '+token);}
 for(const [word,token]of [['meikäläinen','meikäläienn'],['savolainen','savolainne'],['albayrak','albayrka'],['carolina','karolina'],['abc','ca'],['8','3'],['2026','202']])assert.equal(U.matchesSearchWords([word],[token]),reference(word,token));
});
