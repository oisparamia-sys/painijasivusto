'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),U=require('../site-utils.js'),E=require('./export-results.cjs');
test('verified WW and female freestyle divisions are women; GR and mixed divisions keep the source discipline',()=>{
 for(const category of ['Naiset (AM)','TUL Naiset','U20 WW','WW17 Tytöt','Tytöt U17','Aloittelijatytöt'])assert.equal(U.categoryStyle('freestyle',category),'women',category);
 for(const category of ['Tytöt','Naiset','U17 WW','Tytöt GR'])assert.equal(U.categoryStyle('greco',category),'greco',category);
 for(const category of ['Tytöt ja Pojat','Pojat js Tytöt','Miehet ja naiset','U17 Pojat'])assert.equal(U.categoryStyle('freestyle',category),'freestyle',category);
 assert.equal(U.categoryStyle(undefined,'Ystävyysmatsit tytöt'),'unknown');assert.equal(U.categoryStyle(undefined,'U20 WW'),'women');
});
test('browser and source collector agree on verified category classifications',()=>{
 const cases=['Naiset (AM)','U20 WW','Tytöt U17','WW17 Tytöt','Aloittelijatytöt','Pojat js Tytöt','Miehet ja naiset','Tytöt GR','U17 Pojat','Ystävyysmatsit tytöt'].flatMap(category=>['greco','freestyle','women','unknown'].map(code=>[code,category]));
 const script="import sys,json;sys.path.insert(0,sys.argv[1]);from ligadb import style_code;print(json.dumps([style_code({'greco':'Kr.room.','freestyle':'Vapaa','women':'ww','unknown':''}[c],n) or 'unknown' for c,n in json.load(sys.stdin)]))";
 const result=require('node:child_process').spawnSync('python3',['-c',script,__dirname],{input:JSON.stringify(cases),encoding:'utf8'});assert.equal(result.status,0,result.stderr);assert.deepEqual(JSON.parse(result.stdout),cases.map(([code,category])=>U.categoryStyle(code,category)));
});
test('real accepted WW placements including Aino Kuitunen are projected without changing any source row or identity',()=>{
 const ctx={window:{}};vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../data.js'),'utf8'),ctx);const data=ctx.window.PAINI_SHARED_DATA,before=JSON.stringify(data),projected=E.project(data);let ww=0,aino=0,gr=0;
 data.competitions.forEach((c,i)=>c.rows.forEach((r,j)=>{const actual=projected.competitions[i].rows[j];assert.equal(JSON.stringify(actual),JSON.stringify(r));assert.equal(U.resultStyle(projected.competitions[i],r),U.resultStyle(c,r));if(/\bWW\b/i.test(r.category)&&c.categoryStyles?.[r.category]!=='greco'){assert.equal(U.resultStyle(c,r),'women');ww++;}if(r.name==='Aino Kuitunen'&&U.resultStyle(c,r)==='women')aino++;if(c.categoryStyles?.[r.category]==='greco'){assert.equal(U.resultStyle(c,r),'greco');gr++;}}));
 assert.ok(ww>0);assert.ok(aino>0);assert.ok(gr>0);assert.equal(JSON.stringify(data),before);
});
