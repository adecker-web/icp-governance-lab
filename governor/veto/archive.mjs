import {audit as audit18,capture as capture18,unpack as unpack18,json,label,closes} from '../simulation/archive.mjs';
import {ISO,SITE} from '../trial/core.mjs';
import {history} from './history.mjs';
import {hashes,verify} from './api.mjs';
import {evaluate,cutoff} from './score.mjs';
import {summarize,outcome} from './metrics.mjs';
export {json,label,closes};
export function unpack(s){
 return {base:unpack18(s.base),obs:{h:s.obs.h,items:s.obs.items.map(x=>({...x,receipt:Buffer.from(x.receipt,'base64')}))}};
}
export async function capture(data,i){
 const cut=i?closes[i-1]:cutoff(data);
 if(!cut||cut>cutoff(data))throw Error('Future cutoff');
 const base=await capture18(data.base,i),items=[];
 for(const x of data.obs.items){
   if(Number(x.at)>=cut||(await verify(x))>=cut)break;
   items.push({...x,parent:[...x.parent],receipt:Buffer.from(x.receipt).toString('base64')});
 }
 const h={...data.obs.h,count:items.length};
 const s={i,cut,modules:hashes,base,obs:{h,items}};
 s.report=await evaluate(unpack(s),cut);
 if(!i){
   s.history=summarize(history);
   s.replay=history;
 }
 return s;
}
export async function audit(s){
 const d=unpack(s);
 if(!Number.isInteger(s.i)||s.i<0||s.i>closes.length||s.i!==s.base.i||json(s.modules)!==json(hashes)||
    s.cut!==(s.i?closes[s.i-1]:cutoff(d))||s.obs.items.some(x=>Number(x.at)>=s.cut))throw Error('Bad reporting interval');
 await audit18(s.base);
 const r=await evaluate(d,s.cut);
 if(json(r)!==json(s.report)||r.journal.length!==s.obs.items.length)throw Error('Governance report mismatch');
 if(!s.i&&(json(s.history)!==json(summarize(history))||json(s.replay)!==json(history)))throw Error('Replay mismatch');
 return r;
}
export function markdown(s){
 const t=s.i?s.report.summary:s.history;
 const rows=s.i?s.report.rows:s.replay;
 const fmt=n=>n==null?'—':String(Math.round(n));
 return ['# Phase 19 · '+(s.i?label(s.i):'Opening replay'),'',
   '[Four-way comparison]('+SITE+'?veto) · [Rules](../PROTOCOL.md) · [Audit data]('+label(s.i)+'.json)','',
   (s.i?'Observations through ':'Historical reconstruction recorded at ')+ISO(s.cut-1)+'.',
   s.i?'Only records with verified timing enter the comparison.':'This sample includes only executed stages. It cannot estimate how often stakeholders would reject an AI approval. No replay counts as a live observation.','',
   'Observed stages · '+t.seen+' · Insufficient or late · '+t.missing+' · Pending · '+t.pending+' · Matched decisions · '+t.settled+'.','',
   'Seven-day outcomes · '+t.scored+' · Reversed stages · '+t.events+' · Incidents · '+t.incidents+' · Failed executions · '+t.failed+'.','',
   '| System | Proceed | Stop | Differ from NNS | Proceed then reversal | Distinct incidents missed | Hold without reversal | Proceed then execution failed |',
   '|---|---:|---:|---:|---:|---:|---:|---:|',
   ...t.results.map(x=>'| '+[x.label,x.proceed,x.stop,x.disagreements,x.misses,x.missedIncidents,x.holds,x.failed].join(' | ')+' |'),'',
   'The first three counts use matched decisions. Reversal and hold columns require complete follow-up. Failures are separate. A hold includes a recommendation for a smaller stage.','',
   '## What the simulated veto changed','',
   'AI changed '+t.changes+' automated decisions. Stakeholders rejected '+t.rejected+' proposals. The veto blocked '+t.vetoes+' AI approvals and '+t.waiting+' are waiting for a decision. Mean wait in seconds · '+fmt(t.wait)+' across '+t.waitN+' measured approvals. Mean local policy instructions · '+fmt(t.instructions)+' across '+t.measured+' measurements. A dash means no measurement.','',
   'The NNS result stands in for a stakeholder vote. C and D share SSGI-operated forecasts. Rejections have no observed rollout outcome. Neither a veto nor a hold proves that harm was avoided.','',
   '## Evidence','',
   'Live receipts including the opening record · '+s.report.journal.length+' · Coverage notices · '+s.report.issues.length+'.','',
   ...s.report.issues.map(x=>'- '+x),'',
   '| Proposal | NNS | Checks | Checks + AI | Simulated veto | AI reason | Wait (s) | Observed result |',
   '|---|---|---|---|---|---|---:|---|',
   ...rows.map(x=>'| [#'+x.id+'](https://dashboard.internetcomputer.org/proposal/'+x.id+') | '+
      [...x.calls,x.plan?.reason||x.status,fmt(x.wait),outcome(x)].join(' | ')+' |'),''].join('\n');
}
