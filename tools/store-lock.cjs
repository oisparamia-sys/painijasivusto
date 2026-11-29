'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const held=new Map(),NAME='.paini-write.lock';
const busy=()=>new Error('Aineiston tallennus tai palautus on jo käynnissä. Yritä uudelleen sen valmistuttua.');
function alive(pid){if(!Number.isSafeInteger(pid)||pid<1)return true;try{process.kill(pid,0);return true;}catch(e){if(e.code==='ESRCH')return false;return true;}}
function take(file,record){
 const candidate=file+'.'+crypto.randomBytes(16).toString('hex')+'.owner';
 const fd=fs.openSync(candidate,'wx',0o600);try{fs.writeFileSync(fd,record);fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
 try{fs.linkSync(candidate,file);return;}catch(e){if(e.code!=='EEXIST')throw e;}finally{fs.unlinkSync(candidate);}
 let old,owner;try{old=fs.readFileSync(file,'utf8');owner=JSON.parse(old);}catch{throw busy();}
 if(alive(owner.pid)||!/^[a-f0-9]{32}$/.test(owner.token||''))throw busy();
 // Only one reaper may inspect/delete this particular abandoned owner.
 // Fresh owners use a different token; a delayed reaper must never unlink them.
 const reaper=file+'.reap-'+owner.token;try{fs.mkdirSync(reaper,{mode:0o700});}catch{throw busy();}
 try{if(fs.readFileSync(file,'utf8')!==old)throw busy();fs.unlinkSync(file);}
 finally{fs.rmdirSync(reaper);}
 try{take(file,record);}catch(e){throw e;}
}
// This API wraps synchronous filesystem operations and their rollback.
function withLock(root,work){
 root=fs.realpathSync(root);if(held.has(root))return work();
 const file=path.join(root,NAME),record=JSON.stringify({pid:process.pid,token:crypto.randomBytes(16).toString('hex')});take(file,record);held.set(root,record);
 try{return work();}finally{held.delete(root);if(fs.readFileSync(file,'utf8')!==record)throw new Error('Tallennuslukon omistaja muuttui; lukkoa ei poistettu.');fs.unlinkSync(file);}
}
module.exports={withLock,NAME};
