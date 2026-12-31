// Append one actual observation per reporting checkpoint. Never invent missed snapshots.
import {readFileSync as read,writeFileSync as write,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {due,closes,pad} from '../trial/core.mjs';
import {collect,evaluate,exportCSV,stringify} from './watch.mjs';
import {stamp} from './kernel.mjs';
import opening from './opening.json' with {type:'json'};
import spec from './model.json' with {type:'json'};
const folder='impact65/reports/';
const key=i=>'snapshot-'+pad(i)+'.json';
export function continuity(prior,next){
 assert.ok(prior.clock<next.clock);
 for(const p of prior.rows){
  const r=next.rows.find(r=>r.id===p.id);
  if(!r){
   assert.ok(p.incident===undefined&&next.skipped.some(s=>s.id===p.id&&s.reason==='Late receipt'),'Lost forecast');
   continue;
  }
  for(const k of ['input','forecast','certified','old','next'])assert.deepEqual(r[k],p[k],k);
  if(p.incident!==undefined)assert.equal(r.incident,p.incident);
  if(p.source&&r.source)assert.deepEqual(r.source,p.source);
 }
}
export async function audit(){
 const records=[];
 for(const file of readdirSync(folder).filter(p=>p.endsWith('.json')).sort()){
  const {opening:stored,evidence,result}=JSON.parse(read(folder+file));
  assert.deepEqual(stored,opening);
  assert.deepEqual(await evaluate(evidence),result);
  const i=due(result.clock);
  assert.equal(file,key(i));
  if(records.length)continuity(records.at(-1),result);
  else assert.ok(i===0&&result.clock<spec.launch&&result.rows.length===0);
  records.push(result);
 }
 assert.ok(records.length);
 return records;
}
function exportScores(records){
 const scores=['checkpoint,as_of_utc,eligible,excluded,scored,reversed,incidents,gen2_brier,history_brier,pooled_brier,risk_hits,risk_misses,risk_false_alarms,source_coverage,source_hits,source_misses,source_false_alarms,healthy'];
 for(const r of records){
  const {n,positives,incidents,losses,risk,source}=r.summary;
  scores.push([due(r.clock),stamp(r.clock),r.rows.length,r.skipped.length,n,positives,incidents,losses.gen2,
   losses.history,losses.pooled,risk.hits,risk.misses,risk.falseAlarms,source.covered,source.hits,source.missed,source.falseAlarms,+r.ok].join(','));
 }
 return {'scores.csv':scores.join('\n')+'\n','forecasts.csv':exportCSV(records.at(-1))};
}
if(import.meta.main){
 const mode=process.argv[2];
 assert.ok(['--publish','--check','--export'].includes(mode));
 let records=await audit();
 if(mode==='--publish'){
  const {result,evidence}=await collect();
  assert.ok(result.ok&&result.sourceAvailable,'Incomplete observation services');
  const i=due(result.clock);
  if(i>due(records.at(-1).clock)){
   assert.ok(result.clock>=closes[i-1]);
   continuity(records.at(-1),result);
   write(folder+key(i),stringify({opening,evidence,result}),{flag:'wx'});
   records=await audit();
  }
 }
 for(const [file,body] of Object.entries(exportScores(records))){
  if(mode!=='--check')write(folder+file,body);
  else assert.equal(read(folder+file,'utf8'),body);
 }
 console.log(records.length,'verified snapshots. Latest',stamp(records.at(-1).clock));
}
