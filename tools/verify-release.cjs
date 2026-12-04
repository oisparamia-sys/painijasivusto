'use strict';
async function verify({github,context,runId}){
 if(!/^[1-9]\d{0,15}$/.test(String(runId)))throw Error('Ajotunnus ei kelpaa');
 const {data:run}=await github.rest.actions.getWorkflowRun({...context.repo,run_id:Number(runId)});
 if(run.path!=='.github/workflows/mobile-tests.yml'||run.head_branch!=='main'||run.conclusion!=='success'||!['push','workflow_dispatch','workflow_call'].includes(run.event)||!/^[a-f0-9]{40}$/.test(run.head_sha))throw Error('Palautuksen lähteen pitää olla testattu ja julkaistu pääversio');
 const jobs=await github.paginate(github.rest.actions.listJobsForWorkflowRun,{...context.repo,run_id:run.id,per_page:100});
 if(!jobs.some(j=>j.name==='mobile'&&j.conclusion==='success')||!jobs.some(j=>j.name==='publish'&&j.conclusion==='success'))throw Error('Lähdeversiota ei ole testattu ja julkaistu');
 const artifacts=await github.paginate(github.rest.actions.listWorkflowRunArtifacts,{...context.repo,run_id:run.id,per_page:100});
 return {run:String(run.id),sha:run.head_sha,cached:artifacts.some(a=>a.name==='github-pages'&&!a.expired)};
}module.exports={verify};
