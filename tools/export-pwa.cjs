'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const scripts=['anonymous-stats','personal-tools','site-extras','kisat-data','kisat','security','theme','appearance','early-navigation','mobile-ui','design','i18n','translations','palaute','fresh-data','data-access','athlete-registry','site-utils','search-assist','site-metrics','notifications','home-settings','site-features','script','ottelut','home-preview','calendar-core','calendar','storage-settings','responsive-tables','pwa'].map(n=>n+'.js');
const styles=['kisat','style','palaute','features','mobile','design','arena','alternatives','calendar','responsive','pwa'].map(n=>n+'.css');
function build(root='.',check=false){
 const files=['index.html','offline.html','tietosuoja.html','manifest.webmanifest',...scripts,...styles,'assets/wrestling-800.jpg','assets/wrestling-1600.jpg','assets/app/icon-192.png','assets/app/icon-512.png','assets/app/maskable-512.png',...fs.readdirSync(path.join(root,'assets/calendar')).filter(f=>f.endsWith('.webp')).map(f=>'assets/calendar/'+f)].sort().map(file=>({file,sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex')}));
 const template=fs.readFileSync(path.join(__dirname,'service-worker-template.js'),'utf8'),workerSha256=crypto.createHash('sha256').update(template).digest('hex'),version=crypto.createHash('sha256').update(JSON.stringify(files)+'\n'+workerSha256).digest('hex'),manifest=JSON.stringify({version:1,release:version,workerSha256,files},null,2)+'\n',worker=template.replace('__PAINI_SHELL_VERSION__',version);
 for(const [file,text] of [['pwa-assets.json',manifest],['sw.js',worker]])if(check){if(!fs.existsSync(path.join(root,file))||fs.readFileSync(path.join(root,file),'utf8')!==text)throw Error('PWA-julkaisun tiedostot eivät täsmää. Muodosta ne työkalulla tools/export-pwa.cjs.');}else fs.writeFileSync(path.join(root,file),text);
 return {version,files};
}
module.exports={build};if(require.main===module)console.log(JSON.stringify(build('.',process.argv.includes('--check'))));
