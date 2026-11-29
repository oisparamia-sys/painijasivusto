'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),Q=require('./review-core.cjs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),core=require.resolve('./review-core.cjs');
async function waitFile(file){for(let i=0;i<300;i++){if(fs.existsSync(file))return;await sleep(10);}throw Error('Child did not reach barrier');}
function child(root,code){const p=spawn(process.execPath,['-e',`const fs=require('node:fs'),path=require('node:path'),Q=require(${JSON.stringify(core)}),root=${JSON.stringify(root)};${code}`]);let out='';p.stderr.on('data',d=>out+=d);const done=new Promise(resolve=>p.on('close',code=>resolve({code,out})));return{p,done};}
test('concurrent saves cannot both read the baseline or overwrite a successful batch',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'paini-exclusive-'));try{
  for(const f of ['data.js','muutosjono.json'])fs.writeFileSync(path.join(root,f),'before');
  const first=child(root,`Q.withLock(root,()=>{fs.writeFileSync(path.join(root,'ready'),'yes');while(!fs.existsSync(path.join(root,'release')))Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,5);Q.transaction(root,new Map([['data.js','first'],['muutosjono.json','first']]));});`);
  await waitFile(path.join(root,'ready'));
  const second=child(root,`try{Q.withLock(root,()=>{fs.writeFileSync(path.join(root,'read-second'),'unsafe');Q.transaction(root,new Map([['data.js','second'],['muutosjono.json','second']]));});}catch(e){console.error(e.message);process.exitCode=2;}`);
  const loser=await second.done;assert.equal(loser.code,2);assert.match(loser.out,/jo käynnissä/);assert.equal(fs.existsSync(path.join(root,'read-second')),false);
  fs.writeFileSync(path.join(root,'release'),'go');assert.equal((await first.done).code,0);
  for(const f of ['data.js','muutosjono.json'])assert.equal(fs.readFileSync(path.join(root,f),'utf8'),'first');
  assert.equal(fs.existsSync(path.join(root,'.paini-write.lock')),false);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
test('a crashed owner is recovered under the same exclusive lock before a new save',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'paini-crashed-lock-'));try{
  fs.writeFileSync(path.join(root,'data.js'),'half');
  const first=child(root,`Q.withLock(root,()=>{fs.writeFileSync(path.join(root,'.paini-transaction.json'),JSON.stringify({pid:process.pid,entries:[['data.js',Buffer.from('before').toString('base64')]]}));fs.writeFileSync(path.join(root,'ready'),'yes');while(true)Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,50);});`);
  await waitFile(path.join(root,'ready'));first.p.kill('SIGKILL');await first.done;
  Q.recover(root);assert.equal(fs.readFileSync(path.join(root,'data.js'),'utf8'),'before');assert.equal(fs.existsSync(path.join(root,'.paini-write.lock')),false);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
