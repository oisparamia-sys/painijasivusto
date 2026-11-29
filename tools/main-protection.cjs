'use strict';
// Generates a reviewable proposal only. This tool never changes GitHub settings.
const {allowed}=require('./data-candidate.cjs');
function proposal(reviewer){
 if(reviewer!==undefined&&!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(reviewer))throw Error('Katselmoijan GitHub-tunnus ei kelpaa');
 return{required_status_checks:{strict:true,checks:[{context:'mobile',app_id:15368}]},enforce_admins:true,required_pull_request_reviews:{dismiss_stale_reviews:true,require_code_owner_reviews:!!reviewer,required_approving_review_count:0},restrictions:null,allow_force_pushes:false,allow_deletions:false,required_conversation_resolution:true};
}
function codeowners(reviewer){
 if(!reviewer)throw Error('Nimetty toinen katselmoija tarvitaan');proposal(reviewer);
 const roots=['data.js','ottelut-data.js','tietokanta.sqlite.gz','tietokanta-tila.json','database-public-index.json','database-issues.json','etusivu-aineisto.json','haun-tila.json','hakuraportti.md','ottelut-raportti.json','ottelut-raportti.md','ottelut-public.json','ottelut-manifest.json','kattavuus.json','kattavuushistoria.json','aineisto-manifest.json','muutosjono.json','hyvaksyntapaatokset.json','calendar-data.json','calendar-report.json','calendar-manifest.json','tietovarasto/index.json','tietovarasto/lahdehistoria.jsonl'];
 for(const file of roots)if(!allowed(file,'results')&&!allowed(file,'calendar'))throw Error('Aineistopoikkeus ei kelpaa');
 return '# Code requires the named reviewer. Verified data updates use the isolated data path.\n* @'+reviewer+'\n'+roots.map(f=>'/'+f+'\n').join('')+'/tulokset/*.json\n/tietovarasto/lahteet/*.gz\n/tietovarasto/versiot/*.gz\n';
}
module.exports={proposal,codeowners};if(require.main===module)console.log(JSON.stringify({note:'Vain ehdotus; ei muuta asetuksia. Katselmointipäätös odottaa käyttäjää.',protection:proposal(process.argv[2]),automationVariable:{name:'PAINI_PROTECTED_MAIN',value:'true'},workflowPermissions:{default_workflow_permissions:'read',can_approve_pull_request_reviews:true}},null,2));
