'use strict';
const {allowed}=require('./data-candidate.cjs');
async function merge({github,context,core,number,revision,pause=ms=>new Promise(resolve=>setTimeout(resolve,ms)),maxAttempts=40}){
 if(context.eventName!=='workflow_dispatch'||context.actor!=='github-actions[bot]'||!Number.isSafeInteger(number)||number<1||!/^[a-f0-9]{40}$/.test(revision))throw Error('Automaattisen yhdistämisen kutsu ei kelpaa');
 const {data:pr}=await github.rest.pulls.get({...context.repo,pull_number:number});
 const match=/^auto-(calendar|results)-\d+$/.exec(pr.head.ref);
 if(pr.state!=='open'||pr.user.login!=='github-actions[bot]'||pr.base.ref!=='main'||pr.head.repo.full_name!==pr.base.repo.full_name||pr.head.sha!==revision||!match)throw Error('Aineistomuutospyyntö muuttui tai sen alkuperä ei kelpaa');
 const files=await github.paginate(github.rest.pulls.listFiles,{...context.repo,pull_number:number,per_page:100});
 if(!files.length||files.some(f=>!allowed(f.filename,match[1])||f.status==='removed'||f.previous_filename))throw Error('Aineistomuutospyyntö sisältää kiellettyjä tiedostoja');
 // workflow_dispatch job checks are not eligible as required PR checks.
 // Verify the real completed test job before reporting its result as the
 // commit status recommended by GitHub; never manufacture an untested pass.
 if(!Number.isSafeInteger(context.runId)||context.runId<1)throw Error('Testiajon tunniste puuttuu');
 const {data:run}=await github.rest.actions.getWorkflowRun({...context.repo,run_id:context.runId});
 if(run.event!=='workflow_dispatch'||run.path!=='.github/workflows/mobile-tests.yml'||run.head_sha!==revision||run.head_branch!==pr.head.ref||run.actor?.login!=='github-actions[bot]')throw Error('Testiajo ei vastaa aineistoehdotusta');
 const jobs=await github.paginate(github.rest.actions.listJobsForWorkflowRun,{...context.repo,run_id:context.runId,filter:'latest',per_page:100});
 const tests=jobs.filter(job=>job.name==='mobile');
 if(tests.length!==1||tests[0].run_id!==context.runId||tests[0].head_sha!==revision||tests[0].status!=='completed'||tests[0].conclusion!=='success')throw Error('Pakollinen testiajo ei ole onnistunut tälle versiolle');
 await github.rest.repos.createCommitStatus({...context.repo,sha:revision,state:'success',context:'mobile',description:'Aineiston ja puhelinselainten pakolliset testit onnistuivat',target_url:`https://github.com/${context.repo.owner}/${context.repo.repo}/actions/runs/${context.runId}`});
 // GitHub enforces the branch's required checks/reviews; no bypass is used.
 let result;
 for(let attempt=0;attempt<maxAttempts;attempt++){
  const {data:current}=await github.rest.pulls.get({...context.repo,pull_number:number});
  if(current.state!=='open'||current.head.sha!==revision||current.base.ref!=='main'||current.user.login!=='github-actions[bot]'||current.head.ref!==pr.head.ref||current.head.repo.full_name!==pr.base.repo.full_name)throw Error('Aineistomuutospyyntö muuttui testien odottamisen aikana');
  try{({data:result}=await github.rest.pulls.merge({...context.repo,pull_number:number,sha:revision,merge_method:'squash'}));break;}
  catch(error){
   // Another legitimate PR-triggered check can still be running. GitHub keeps
   // enforcing its policy on every attempt; no check or approval is bypassed.
   if(error.status!==405||!/Required status check .* is in progress\./.test(error.message)||attempt+1>=maxAttempts)throw error;
   core.info?.('GitHub odottaa vielä toisen pakollisen testiajon valmistumista.');await pause(30000);
  }
 }
 if(!result?.merged)throw Error('GitHub ei hyväksynyt aineistoehdotuksen yhdistämistä');
 // A squash changes the commit ID. Its tree must still be exactly the tested tree.
 const {data:test}=await github.rest.git.getCommit({...context.repo,commit_sha:revision}),{data:merged}=await github.rest.git.getCommit({...context.repo,commit_sha:result.sha});if(test.tree.sha!==merged.tree.sha)throw Error('Yhdistetyn version sisältö ei vastaa testattua versiota; julkaisua ei tehdä');
 core.setOutput('revision',result.sha);
 // Deployment must run from main so the Pages environment can reject every
 // other branch. The merged commit receives its own final tests and archive.
 await github.rest.actions.createWorkflowDispatch({...context.repo,workflow_id:'mobile-tests.yml',ref:'main',inputs:{revision:result.sha}});
}
module.exports={merge};
