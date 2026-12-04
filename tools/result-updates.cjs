'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function build(data,root='.',at=new Date().toISOString()){
 const file=path.join(root,'tulosmuutokset.json');let previous=null;if(fs.existsSync(file))previous=JSON.parse(fs.readFileSync(file,'utf8'));if(previous&&previous.version!==1)throw Error('Tuloslisäysten historia ei kelpaa');
 const old=new Map((previous?.competitions||[]).map(c=>[c.source,c])),competitions=data.competitions.map(c=>{const sha256=crypto.createHash('sha256').update(JSON.stringify(c.rows)).digest('hex'),saved=old.get(c.source);return {source:c.source,title:c.title,sha256,rows:c.rows.length,addedAt:saved?.addedAt||(previous&&!saved?at:null),changedAt:saved&&saved.sha256!==sha256?at:saved?.changedAt||null};});
 const result={version:1,startedAt:previous?.startedAt||at,competitions};fs.writeFileSync(file,JSON.stringify(result)+'\n');return result;
}module.exports={build};
