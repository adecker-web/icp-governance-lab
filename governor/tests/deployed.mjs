// Verify release binaries against IC certified state and browser assets against the public gateway.
import {HttpAgent, StatePaths} from '@icp-sdk/core/agent';
import {Principal} from '@icp-sdk/core/principal';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const agent=await HttpAgent.create({host:'https://icp-api.io'});
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const target=(role,key)=>Principal.fromText(process.env[key]||
  JSON.parse(readFileSync('deploy/'+role+'/.icp/data/mappings/ic.ids.json'))['governance-'+role]);
const frontend=target('dashboard','DASHBOARD_ID');
const roles=[['router',target('router','MODEL_ID')],['observer',target('observer','OBSERVER_ID')],['dashboard',frontend]];
if(process.argv.includes('--phase5'))roles.push(['specialist',target('specialist','SPECIALIST_ID')],['language',target('language','LANGUAGE_ID')]);
if(process.argv.includes('--phase7'))roles.push(['rapid',target('rapid','RAPID_ID')],['analyst',target('analyst','ANALYST_ID')]);
if(process.argv.includes('--phase8'))roles.push(['hybrid',target('hybrid','HYBRID_ID')],['reviewer',target('reviewer','REVIEWER_ID')]);
if(process.argv.includes('--phase9'))roles.push(['predict',target('predict','PREDICT_ID')],['critic',target('critic','CRITIC_ID')]);
if(process.argv.includes('--phase10'))roles.push(['evidence',target('evidence','EVIDENCE_ID')],['reader',target('reader','READER_ID')]);
if(process.argv.includes('--phase11'))roles.push(['rollback',target('rollback','ROLLBACK_ID')],['scout',target('scout','SCOUT_ID')]);
if(process.argv.includes('--phase12'))roles.push(['regression',target('regression','REGRESSION_ID')],['planner',target('planner','PLANNER_ID')]);
if(process.argv.includes('--phase13'))roles.push(['differential',target('differential','DIFFERENTIAL_ID')],['designer',target('designer','DESIGNER_ID')]);
if(process.argv.includes('--phase14'))roles.push(['adaptive',target('adaptive','ADAPTIVE_ID')],['composer',target('composer','COMPOSER_ID')]);
if(process.argv.includes('--phase15'))roles.push(['stateful',target('stateful','STATEFUL_ID')],['reasoner',target('reasoner','REASONER_ID')]);
if(process.argv.includes('--phase16'))roles.push(['lexical',target('lexical','LEXICAL_ID')],['trigram',target('trigram','TRIGRAM_ID')],['council',target('council','COUNCIL_ID')]);
if(process.argv.includes('--phase17'))roles.push(['learner',target('learner','LEARNER_ID')]);
if(process.argv.includes('--phase18'))roles.push(['simulator',target('simulator','SIMULATOR_ID')]);
if(process.argv.includes('--phase19'))roles.push(['veto',target('veto','VETO_ID')]);
if(process.argv.includes('--phase20'))roles.push(['quorum',target('quorum','QUORUM_ID')]);
if(process.argv.includes('--phase21'))roles.push(['sgm',target('sgm','SGM_ID')],['inference',target('inference','INFERENCE_ID')]);
if(process.argv.includes('--phase22'))roles.push(['sgm2',target('sgm2','SGM2_ID')],['inference2',target('inference2','INFERENCE2_ID')]);
if(process.argv.includes('--phase23'))roles.push(['sgm3',target('sgm3','SGM3_ID')]);
for(const [role,canisterId] of roles){
  const path=StatePaths.canisterModuleHash(canisterId);
  const {values}=await agent.readState({canisterId},{paths:[path]});
  const live=Buffer.from(values.get(path)).toString('hex');
  const archive='build/'+role+'.tar.gz';
  const names=execFileSync('tar',['-tzf',archive],{encoding:'utf8'}).split('\n')
    .filter(item=>/^canisters\/[0-9a-f]{64}\.wasm$/.test(item));
  assert.equal(names.length,1);
  const local=digest(execFileSync('tar',['-xOzf',archive,names[0]],{maxBuffer:101*1024*1024}));
  assert.equal(live,local,role+' installed module differs from bundle');
  console.log(role,canisterId.toText(),live);
}
for(const name of ['index.html','style.css','app.js','mark.svg']){
  const url='https://'+frontend.toText()+'.icp.net/'+(name==='index.html'?'':name);
  const result=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(30000)});
  assert.equal(result.status,200);
  const live=digest(new Uint8Array(await result.arrayBuffer()));
  assert.equal(live,digest(readFileSync('deploy/dashboard/site/'+name)),name+' differs from local site');
  console.log(name,live);
}
