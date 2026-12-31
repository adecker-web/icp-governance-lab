import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {replay,score,project,inputs,supply,exit} from './kernel.mjs';
import {archived,coverage,checks,probe} from './checks.mjs';
import spec from './model.json' with {type:'json'};
import packets from '../rollback/packets.json' with {type:'json'};
const mode=process.argv[2];
mkdirSync('build/65',{recursive:true});
const rows=replay().map(r=>({...r,source:archived(r.input)}));
const summary={...score(rows),source:coverage(rows)};
const history=['proposal,prior,as_filed,half_step,training_n,gen2_bp,history_bp,pooled_bp,half_step_bp,source_alert,risk_alert,exposure_flag,incident'];
for(const r of rows){
 const p=packets.find(x=>x.id===r.id);
 const [t,pair,start,bp]=r.input;
 assert.deepEqual([p.old,p.next],spec.pairs[pair-1]);
 assert.equal(t,p.filed);assert.equal(p.bp,bp);
 const [,end,half,n,a,b,c,d]=project(r.input);
 history.push([r.id,start,end,half,n,a,b,c,d,r.source?Number(!!r.source.warnings.length):'',+r.forecast.execute.riskFlag,
  +r.forecast.execute.exposureFlag,r.incident||''].join(','));
}
const cases=['years,lag_days,realization_bp,reserve_bp,cost_icp_per_year,burn_bp,reference_net,exit_net,modified_net,change_vs_reference,avoided,additional_burn_needed'];
const trace=spec.rows.map(r=>project(inputs(r)));
for(const years of [1,5,10,20])for(const lag of [0,90,365,7300])for(const share of [0,2500,10000])
 for(const reserve of [0,2500,10000])for(const cost of [0,250000])for(const burn of [0,10000,200000]){
  const x=[years,lag,share,reserve,cost,burn],r=supply(x);
  trace.push(exit(x));
  assert.ok(r.capacity<=r.mint-r.providers&&r.avoided<=r.capacity&&r.avoided<=r.potential);
  assert.ok(r.issued>=r.providers+r.expense&&r.obligations>=r.providers);
  assert.equal(r.modified,r.baseline-r.avoided+r.expense+r.fees-r.consumed);
  assert.ok(r.threshold*r.fees>=r.issued*10000&&(r.threshold-1)*r.fees<r.issued*10000);
  if(!share||reserve===10000||lag>=years*365)assert.equal(r.avoided,0);
  cases.push([...x,r.baseline,r.permanent,r.modified,r.difference,r.avoided,r.additionalBurn].join(','));
 }
trace.push(checks(probe),checks([1000,50000,16,1000,3000,20000,999,40000,12,800,1100,10000]));
assert.equal(rows.length,58);
assert.equal(cases.length,865);
if(mode==='--motoko')assert.equal(read('build/65/test.trace','utf8'),trace.join('\n')+'\n');
for(const [path,data] of Object.entries({'replay.csv':history.join('\n'),'scenarios.csv':cases.join('\n'),
 'replay.json':JSON.stringify(summary)})){
 if(mode==='--write')write('build/65/'+path,data+'\n');
 else assert.equal(data+'\n',read('impact65/'+path,'utf8'));
}
console.log(summary,cases.length-1,'interventions',mode==='--motoko'?trace.length+' cross-runtime matches':'');
