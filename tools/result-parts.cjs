'use strict';
const crypto=require('node:crypto'),{isDeepStrictEqual}=require('node:util');
const partPattern=/^tulokset\/(competitions|athletes)-([a-f0-9]{64})\.json$/;
const digest=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
function index(raw){
 if(raw===null||raw===undefined)return null;
 const value=JSON.parse(raw.toString());
 if(value.version!==2||!Array.isArray(value.parts)||value.parts.length>20000||!Number.isSafeInteger(value.competitionCount)||value.competitionCount<0||!Number.isSafeInteger(value.athleteCount)||value.athleteCount<0)throw Error('Tulososien hakemisto ei kelpaa');
 const seen=new Set();for(const part of value.parts){const match=partPattern.exec(part.file||'');if(!match||match[1]!==part.kind||match[2]!==part.sha256||seen.has(part.file))throw Error('Tulososan viite ei kelpaa');seen.add(part.file);}
 return value;
}
function retained({current,previous,baseCurrent,basePrevious}){
 const now=index(current),before=index(previous),old=index(baseCurrent),older=index(basePrevious);
 if(!now)throw Error('Nykyinen tuloshakemisto puuttuu');
 if(!isDeepStrictEqual(now,old)){if(!isDeepStrictEqual(before,old))throw Error('Edellinen tuloshakemisto ei vastaa pääversion säilytettävää versiota');}
 else if(!isDeepStrictEqual(before,older))throw Error('Edellisen tuloshakemiston muuttaminen ilman uutta versiota on kielletty');
 return new Map([...now.parts,...(before?.parts||[])].map(part=>[part.file,part]));
}
function removable(file,keep){if(!partPattern.test(file)||keep.has(file))throw Error('Nykyisen tai edellisen version tarvitsemaa tulososaa ei saa poistaa: '+file);}
function changes(files){
 const result=files.flatMap(file=>{if(!file.previous_filename)return[file];if(file.status==='renamed'&&file.previous_filename==='tulokset/index.json'&&file.filename==='tulokset/previous-index.json'&&files.some(entry=>entry.filename==='tulokset/index.json'&&entry.status!=='removed'&&!entry.previous_filename))return[{filename:file.filename,status:'modified'}];const before=partPattern.exec(file.previous_filename),after=partPattern.exec(file.filename);if(file.status!=='renamed'||!before||!after||before[1]!==after[1]||file.filename===file.previous_filename)throw Error('Aineistomuutospyyntö sisältää kielletyn uudelleennimeämisen');return[{filename:file.previous_filename,status:'removed'},{filename:file.filename,status:'added'}];});
 if(new Set(result.map(file=>file.filename)).size!==result.length)throw Error('Aineistomuutospyynnössä on ristiriitaisia tiedostomuutoksia');return result;
}
function checkPart(file,bytes){const match=partPattern.exec(file);if(!match||!bytes||digest(bytes)!==match[2])throw Error('Tulososan sisältö ei vastaa tiedoston tarkistussummaa: '+file);JSON.parse(bytes.toString());}
// Read only immutable Git objects; never execute code from a proposed update.
async function verifyRemote({github,repo,revision,base,files}){
 files=changes(files);
 if(!files.some(file=>file.filename.startsWith('tulokset/')))return;
 async function tree(sha){const {data:commit}=await github.rest.git.getCommit({...repo,commit_sha:sha}),{data:t}=await github.rest.git.getTree({...repo,tree_sha:commit.tree.sha,recursive:'1'});if(t.truncated)throw Error('Tulososien tiedostoluettelo jäi vajaaksi');return new Map(t.tree.map(entry=>[entry.path,entry]));}
 const [head,old]=await Promise.all([tree(revision),tree(base)]),cache=new Map();
 async function read(entries,file){const entry=entries.get(file);if(!entry)return null;if(entry.type!=='blob'||entry.mode!=='100644'||entry.size>128*1024*1024)throw Error('Tulososan Git-tiedostoviite ei kelpaa');if(!cache.has(entry.sha)){const {data:blob}=await github.rest.git.getBlob({...repo,file_sha:entry.sha});if(blob.encoding!=='base64')throw Error('Git-tiedoston sisältö ei kelpaa');cache.set(entry.sha,Buffer.from(blob.content,'base64'));}return cache.get(entry.sha);}
 const [current,previous,baseCurrent,basePrevious]=await Promise.all([read(head,'tulokset/index.json'),read(head,'tulokset/previous-index.json'),read(old,'tulokset/index.json'),read(old,'tulokset/previous-index.json')]);
 const keep=retained({current,previous,baseCurrent,basePrevious});
 for(const file of keep.keys()){const entry=head.get(file);if(!entry||entry.type!=='blob'||entry.mode!=='100644')throw Error('Säilytettävän version tulososa puuttuu: '+file);}
 for(const file of files.filter(file=>file.filename.startsWith('tulokset/'))){if(file.status==='removed'){removable(file.filename,keep);checkPart(file.filename,await read(old,file.filename));}else if(partPattern.test(file.filename))checkPart(file.filename,await read(head,file.filename));}
}
module.exports={partPattern,index,retained,removable,changes,checkPart,verifyRemote};
