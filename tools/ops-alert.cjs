'use strict';
async function notify({github,context,key,name,url}){
 if(!/^[a-z0-9-]{1,60}$/i.test(String(key)))throw Error('Invalid incident key');
 const link=new URL(url);if(link.origin!=='https://github.com'||!link.pathname.startsWith('/'+context.repo.owner+'/'+context.repo.repo+'/actions/runs/'))throw Error('Invalid incident source');
 const marker='<!-- paini-incident:'+key+' -->',body=marker+'\nAutomaattinen tarkistus havaitsi ongelman: '+String(name).slice(0,200)+'\n\n[Avaa suoritusloki]('+link.href+')\n\nTarkista vaikutus julkaistun sivuston tietoihin. Aiempi aineisto säilytetään.';
 const issues=await github.paginate(github.rest.issues.listForRepo,{...context.repo,state:'open',creator:'github-actions[bot]',per_page:100}),existing=issues.find(i=>!i.pull_request&&i.body?.startsWith(marker));
 return existing?github.rest.issues.update({...context.repo,issue_number:existing.number,body}):github.rest.issues.create({...context.repo,title:'Toimintahäiriö: '+String(name).slice(0,180),body});
}
async function superseded({github,context,run}){
 if(run.path!=='.github/workflows/mobile-tests.yml'||run.head_branch!=='main'||run.conclusion!=='failure')return false;
 const {data:main}=await github.rest.repos.getBranch({...context.repo,branch:'main'});if(main.commit.sha===run.head_sha)return false;
 const jobs=await github.paginate(github.rest.actions.listJobsForWorkflowRun,{...context.repo,run_id:run.id,per_page:100});
 return jobs.some(j=>j.name==='mobile'&&j.conclusion==='success')&&jobs.some(j=>j.name==='publish'&&j.steps?.some(step=>step.name==='Varmista että testattu versio on yhä uusin'&&step.conclusion==='failure'));
}
module.exports={notify,superseded};
