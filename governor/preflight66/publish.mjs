// Each report is a new snapshot at its real observation time. Never rewrite a snapshot.
import {readFileSync as read,writeFileSync as write,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {due,pad} from '../trial/core.mjs';
import {collect,evaluate,csv,outcomes,stringify,health} from './ledger.mjs';
import {verifySources} from './source.mjs';
import {stamp} from './kernel.mjs';
import {verify} from './api.mjs';
import opening from './opening.json' with {type:'json'};
import spec from './model.json' with {type:'json'};
const folder='preflight66/reports/';
const key=i=>'snapshot-'+pad(i)+'.json';
export async function audit(){
 const reports=[];
 let prior=opening;
 for(const file of readdirSync(folder).filter(p=>p.endsWith('.json')).sort()){
  const {opening:saved,evidence,result}=JSON.parse(read(folder+file));
  assert.deepEqual(saved,opening);
  assert.deepEqual(await evaluate(evidence),result);
  await verify(evidence.receipt,{earlier:prior});
  assert.equal(file,key(due(result.seen)));
  if(reports.length)assert.ok(result.seen>reports.at(-1).seen);
  else assert.ok(result.seen<spec.launch&&result.links.length===0);
  reports.push(result);prior=evidence.receipt;
 }
 assert.ok(reports.length);
 return {reports,prior};
}
function exportScores(reports){
 const scores=['checkpoint,as_of_utc,source_entries,certified,elections,exact_before_election,eligible_rollouts,exact_before_rollout,comparable_early,early_warnings,mature,uncovered_mature,uncovered_reversals,paired,paired_incidents,early_hits,early_misses,early_false_alarms,filing_hits,filing_misses,filing_false_alarms'];
 for(const r of reports){
  const s=r.summary,a=s.earlyErrors,b=s.filingErrors;
  scores.push([due(r.seen),stamp(r.seen),r.rows.length,r.rows.filter(v=>v.certified).length,r.elections.length,
   r.elections.filter(v=>v.before).length,s.eligible,s.early,s.before,s.warnings,s.matured,s.uncovered,
   s.uncoveredReversals,s.paired,s.incidents,a.hits,a.misses,a.falseAlarms,b.hits,b.misses,b.falseAlarms].join(','));
 }
 return {'scores.csv':scores.join('\n')+'\n','records.csv':csv(reports.at(-1).rows),'coverage.csv':outcomes(reports.at(-1))};
}
if(import.meta.main){
 const mode=process.argv[2];
 assert.ok(['--publish','--check','--export'].includes(mode));
 let {reports,prior}=await audit();
 if(mode==='--publish'){
  const {result,evidence,status}=await collect();
  assert.ok(result.healthy&&['Checked','Closed'].includes(health(status,result.seen)),'Incomplete observations');
  await verify(evidence.receipt,{earlier:prior});
  const i=due(result.seen);
  if(i>due(reports.at(-1).seen)){
   verifySources(result.rows);
   write(folder+key(i),stringify({opening,evidence,result}),{flag:'wx'});
   reports=(await audit()).reports;
  }
 }
 for(const [file,body] of Object.entries(exportScores(reports))){
  if(mode!=='--check')write(folder+file,body);
  else assert.equal(read(folder+file,'utf8'),body);
 }
 console.log(reports.length,'verified snapshots. Latest',stamp(reports.at(-1).seen));
}
