'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const rows=require('../translations.js'),{translate:t}=require('../i18n.js');
test('every static public label, instruction and accessible label has both translations',()=>{
 const html=fs.readFileSync('index.html','utf8').replace(/<(style|script)[\s\S]*?<\/\1>/g,'').replace(/<span[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/span>/g,'');
 const texts=[...html.matchAll(/>([^<>]+)</g)].map(m=>m[1].trim().replaceAll('&amp;','&')).filter(value=>/\p{L}/u.test(value));
 const attributes=[...html.matchAll(/(?:aria-label|placeholder)="([^"]+)"/g)].map(m=>m[1]);
 const excluded=new Set(['Kieli / Language / Språk','Suomi','English','Svenska','Painija','painija','.fi','CC BY 3.0']);
 for(const value of [...texts,...attributes])if(!excluded.has(value)){
  assert.notEqual(t(value,'en'),value,'Missing English: '+value);assert.notEqual(t(value,'sv'),value,'Missing Swedish: '+value);
 }
 assert.equal(new Set(rows.map(r=>r[0])).size,rows.length);
});
test('dynamic result and bout counts translate without changing names or numbers',()=>{
 assert.equal(t('302 yhteistä kilpailua, 35 471 kilpailusijoitusta.','en'),'302 shared competitions, 35 471 competition placements.');
 assert.equal(t('Sivu 2 / 142','sv'),'Sida 2 / 142');
 assert.equal(t('Nimet lähdetuloksissa: Urho Susi','en'),'Names in source results: Urho Susi');
 assert.equal(t('Näytä tulokset: SM-kilpailut, Järvenpää','en'),'Show results: SM-kilpailut, Järvenpää');
 assert.equal(t('Urho Susi','sv'),'Urho Susi');assert.equal(t('Sivu 2 / 142','fi'),'Sivu 2 / 142');assert.equal(t('Sivu 2 / 142','de'),'Sivu 2 / 142');
});
test('current privacy keys, short state labels and club singular/plural forms translate completely',()=>{
 const html=fs.readFileSync('tietosuoja.html','utf8'),paragraphs=[...html.matchAll(/<p>([^<]+)<\/p>/g)].map(m=>m[1]);
 for(const prefix of ['Suosikkipainijat,','Selain muistaa myös']){const source=paragraphs.find(p=>p.startsWith(prefix)),row=rows.find(r=>r[0]===source);assert.ok(row,'Current whole paragraph: '+prefix);for(const lang of ['en','sv'])assert.equal(t(source,lang),row[lang==='en'?1:2]);}
 for(const [fi,en,sv] of [['Siirretty','Postponed','Uppskjuten'],['Peruttu','Cancelled','Inställd'],['Näytä lisää','Show more','Visa fler'],['Linkki:','Link:','Länk:']]){assert.equal(t(fi,'en'),en);assert.equal(t(fi,'sv'),sv);}
 assert.equal(t('1 painijatunnusta · 1 kilpailua','en'),'1 wrestler identifier · 1 competition');assert.equal(t('1 painijatunnusta · 2 kilpailua','en'),'1 wrestler identifier · 2 competitions');assert.equal(t('2 painijatunnusta · 1 kilpailua','sv'),'2 brottar-ID:n · 1 tävling');assert.equal(t('1 painijatunnusta · 2 kilpailua','sv'),'1 brottar-ID · 2 tävlingar');
});
