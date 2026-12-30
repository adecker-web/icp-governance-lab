import {verify} from './api.mjs';
import {timing,inspect,totals,visible,raw} from './core.mjs';
import {ISO,SITE} from '../trial/core.mjs';
export function serialize(o){
 return JSON.stringify(o,(_,v)=>typeof v==='bigint'?String(v):ArrayBuffer.isView(v)?Array.from(v):v,2)+'\n';
}
export function capture(data,report,cut,opening){
 const byId=new Map(report.rows.map(x=>[x.id,x]));
 const records=[];
 for(const x of data.items){
   if(x.example!==opening||!visible(x.issued,cut))continue;
   const r=byId.get(String(x.id));
   if(!r)throw Error('No matching observation');
   const {status,decided,executed,failed,slow,early,score,call,explanation,...rest}=x;
   records.push({...rest,decided:r.decided,score:r.reviewed?score:{at:0},call:r.reviewed?call:'Abstain',
     explanation:r.reviewed?explanation:'Review pending',
     early:r.early?Buffer.from(early).toString('base64'):'',slow:r.slow?Buffer.from(slow).toString('base64'):''});
 }
 return records;
}
export async function audit(snapshot){
 const {cutoff,report,records,publication}=snapshot;
 if(serialize(totals(report.rows))!==serialize(report.totals))throw Error('Incorrect totals');
 const map=new Map(report.rows.map(x=>[x.id,x]));
 if(map.size!==report.rows.length||records.length!==report.rows.filter(x=>x.issued).length)throw Error('Incomplete archive');
 const seen=new Set();
 for(const row of records){
   const id=String(row.id),r=map.get(id);
   if(!r||seen.has(id)||row.example!==(publication===0)||row.example!==r.example)throw Error('Invalid cohort');
   seen.add(id);
   const x={...row,early:Buffer.from(row.early,'base64'),slow:Buffer.from(row.slow,'base64')};
   inspect(x);
   if(Number(x.decided)!==r.decided||Number(x.issued)!==r.issued||Number(x.score.at)!==r.reviewed||
     x.control!==r.control||raw(x)!==r.raw||(r.reviewed?x.call:'Pending')!==r.call)throw Error('Review mismatch');
   for(const slow of [false,true]){
     const at=await verify(x,slow);
     if(at!==(slow?r.slow:r.early)||at>=cutoff||timing(x,slow,at,cutoff)!==(slow?r.timing:r.ruleTiming))throw Error('Timing mismatch');
   }
 }
}
export function markdown(x,name){
 const {report:r,publication,opened,cutoff}=x,t=r.totals;
 const heading=publication?'Through '+ISO(cutoff):'Opening checks';
 return ['# Hybrid governor · '+heading,'',
  '[Dashboard]('+SITE+'?hybrid) · [Evidence and certificates]('+name+'.json) · [Study rules](../PROTOCOL.md)','',
  publication?'From '+ISO(opened)+' until the cutoff, the observer saw '+t.observed+' proposals. '+t.pending+' decisions remain open and '+t.unconfirmed+' decided cases lack a timely verified hybrid result.':
  'Enrollment started at '+ISO(opened)+'. These '+r.rows.length+' demonstrations are replays and do not enter the live comparison.','',
  '| Timely hybrid | Support | Reject | Abstain | NNS agreement | NNS disagreement |',
  '|---:|---:|---:|---:|---:|---:|',
  '| '+[t.verified,t.supported,t.rejected,t.abstained,t.agreement,t.disagreement].join(' | ')+' |','',
  'Of '+t.paired+' cases with both receipts verified before the decision, the model changed the rule recommendation on '+t.changed+'. The number of supported proposals that subsequently failed was '+t.failedSupports+'.','',
  'Standard Engine outcomes · '+t.engineResolved+' resolved, '+t.failed+' failed, '+t.detected+' failed actions flagged and '+t.falseAlarms+' successful actions flagged.','',
  '| NNS proposal | Rules | Raw model | Hybrid | Timing | Outcome |','|---|---|---|---|---|---|',
  ...r.rows.map(y=>'| [#'+y.id+'](https://dashboard.internetcomputer.org/proposal/'+y.id+') | '+[y.control,y.raw,y.call,y.timing,y.outcome].join(' | ')+' |'),'',
  'The evidence file contains the grounds for each recommendation, previous governor calls where available and the observer counters. Agreement does not demonstrate benefit. A rejection leaves the alternative unobserved.',
  'Missing relative to Phase 4 · '+r.missingFromHybrid.length+'. Unresolved checks · '+r.issues.length+'.',''].join('\n');
}
