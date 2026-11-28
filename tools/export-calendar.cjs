'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),C=require('../calendar-core.js');
function build(root='.'){
 const raw=fs.readFileSync(path.join(root,'calendar-data.json'),'utf8'),data=C.validate(JSON.parse(raw));
 const value={version:1,file:'calendar-data.json',sha256:crypto.createHash('sha256').update(raw).digest('hex'),updatedAt:data.updatedAt,events:data.events.length,coverage:{start:data.coverage.start,end:data.coverage.end}};
 const file=path.join(root,'calendar-manifest.json');fs.writeFileSync(file+'.tmp',JSON.stringify(value)+'\n');fs.renameSync(file+'.tmp',file);return value;
}
module.exports={build};if(require.main===module)console.log(JSON.stringify(build(process.argv[2]||'.')));
