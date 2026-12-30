import {ISO,SITE,closes,periods,DAY,SETTLE} from '../trial/core.mjs';
import {evaluate,CLOSE,pct,scoreLabel,params} from './score.mjs';
import {hashes} from './api.mjs';
export const deadlines=[...closes,SETTLE+31*DAY,CLOSE];
export const label=i=>!i?'opening':periods[i-1]?.name||['settlement','follow-30','follow-90'][i-14];
export const stringify=x=>JSON.stringify(x,(_,v)=>typeof v==='bigint'?String(v):ArrayBuffer.isView(v)?Array.from(v):v,2)+'\n';
const before=(value,cut)=>Number(value)>0&&Number(value)<cut;
export const unpack=({h,items})=>({h,items:items.map(x=>({...x,slow:Buffer.from(x.slow,'base64'),early:Buffer.from(x.early,'base64')}))});
export async function capture(data,i,cutoff){
 const open=i===0;
 const items=data.items.filter(x=>x.example===open&&before(x.issued,cutoff));
 const h={...data.h,alerts:data.h.alerts.filter(y=>before(y.seen,cutoff)),daily:data.h.daily.filter(y=>before(y.at,cutoff))};
 const report=await evaluate({h,items},cutoff);
 if(open&&(report.rows.length!==8||report.rows.some(x=>!x.early||!x.slow)))throw Error('Opening receipts incomplete');
 if(report.issues.some(x=>x.startsWith('Invalid receipt')))throw Error('Unexpected receipt');
 const rows=items.map((x,k)=>{
   const r=report.rows[k];
   const y={...x,decided:r.decided,failed:r.failed,executed:r.executed,observedDecision:r.decided?x.observedDecision:0,
      resolvedAt:r.failed||r.executed?x.resolvedAt:0,status:!r.decided?1:r.failed?5:r.executed?4:x.status===2?2:3,
      early:r.early?Buffer.from(x.early).toString('base64'):'',slow:r.slow?Buffer.from(x.slow).toString('base64'):''};
   if(!r.reviewed)Object.assign(y,{score:{at:0},call:'Abstain',explanation:'Pending critic'});
   return y;
 });
 return {publication:i,cutoff,hashes,h,items:rows,report};
}
export async function audit(snapshot){
 const {publication:i,cutoff,report}=snapshot;
 if(stringify(hashes)!==stringify(snapshot.hashes)||i<0||i>deadlines.length||!Number.isInteger(i)||
    (i&&deadlines[i-1]!==cutoff)||!i&&cutoff!==Number(snapshot.h.clock)+1)throw Error('Wrong publication');
 if(snapshot.items.some(x=>x.example!==(i===0)||!before(x.issued,cutoff)))throw Error('Mismatched sample');
 const test=await evaluate(unpack(snapshot),cutoff);
 if(test.issues.some(x=>x.startsWith('Invalid receipt'))||stringify(test)!==stringify(report))throw Error('Recomputed results differ');
 if(!i&&(test.rows.length!==8||test.rows.some(x=>!x.early||!x.slow)))throw Error('Replay proof missing');
}
export function markdown(s,name){
 const {h,cutoff,publication:i,report:r}=s,t=r.totals;
 const score=(key,x)=>'| '+[key,x.n,x.events,scoreLabel(x.brier),scoreLabel(x.baseline)].join(' | ')+' |';
 return ['# Predictive governor · '+(i?'Through '+ISO(cutoff):'Opening checks'),'',
  '[Live dashboard]('+SITE+'?predict) · [Forecasts and IC certificates]('+name+'.json) · [Protocol](../PROTOCOL.md)','',
  i?'Cumulative from '+ISO(Number(h.opened))+'. '+t.seen+' observations, '+t.pending+' pending NNS decisions and '+t.unverified+' decisions without a timely certified forecast.':
    'Enrollment began at '+ISO(Number(h.opened))+'. These eight demonstrations were recorded after filing and stay outside the live scores. All 16 receipts were checked.',
  '',i?'There were '+t.paired+' timely pairs. The critic changed '+t.changed+' recommendations. '+t.supported+' supported, '+t.rejected+' opposed and '+t.abstained+' abstained. Directional calls agreed with the NNS '+t.agreement+' times and disagreed '+t.disagreement+' times.':
    'The critic supported #144973. Its forecast assigned a '+pct(r.rows.find(x=>x.id==='144973').roll)+' chance of reversal using the older development fit. The release was rolled back 22.52 hours later in #144987. This is a historical miss.',
  '','## Seven-day probability scores','','Lower Brier scores are better. The baseline is the fixed pooled rate. Failure is conditional on adoption. Reversal is conditional on a forward rollout executing. The two rows use different samples.','',
  '| Live result | Mature cases | Events | Model | Baseline |','|---|---:|---:|---:|---:|',
  score('Execution failure',t.failure),score('Reversal',t.reversal),'',
  '| Follow-up | Complete | Stages reversed | Distinct reversing proposals | Release pairs |','|---|---:|---:|---:|---:|',
  ...t.follow.map(v=>'| '+[v.days+' days',v.n,v.reversed,v.distinctEvents,v.distinctPairs].join(' | ')+' |'),'',
  '## Proposal evidence','',
  '| Proposal | Failure | Reversal | Pre-critic | Critic | Final | NNS | Forecast timing | Critic timing | 7-day watch |','|---|---:|---:|---|---|---|---|---|---|---|',
  ...r.rows.map(x=>'| [#'+x.id+'](https://dashboard.internetcomputer.org/proposal/'+x.id+') | '+[pct(x.chance),pct(x.roll),x.advice,x.critic,x.call,x.outcome,x.timing,x.criticTiming,x.watch[0].state+(x.watch[0].ref?' #'+x.watch[0].ref:'')].join(' | ')+' |'),
  '','Recorded at '+ISO(Number(h.clock))+'. '+h.scans+' scans, '+h.gaps+' scan gaps, '+h.missed+' missed observations and '+h.failedJobs+' job errors. '+r.issues.length+' health warnings. Check the JSON before interpreting incomplete periods.',
  '','In development, '+params.validation.failure.n+' failure observations and '+params.validation.rollback.n+' rollout stages produced slightly worse scores than the pooled baselines. The two reversed stages involved the same release. Reversal alone does not prove a bad decision.',''].join('\n');
}
