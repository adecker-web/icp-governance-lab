import {audit as audit17,capture as capture17,unpack as unpack17,json,label,closes} from '../learning/archive.mjs';
import {ISO,SITE} from '../trial/core.mjs';
import {history} from './history.mjs';
import {hashes,verify} from './api.mjs';
import {evaluate,cutoff} from './score.mjs';
import {summarize,bp,num} from './metrics.mjs';
import {actions} from './model.mjs';
export {json,label,closes};
export function unpack(s){
 return {base:unpack17(s.base),obs:{h:s.obs.h,items:s.obs.items.map(x=>({...x,receipt:Buffer.from(x.receipt,'base64')}))}};
}
export async function capture(data,i){
 const cut=i?closes[i-1]:cutoff(data);
 if(!cut||cut>cutoff(data))throw Error('Future cutoff');
 const base=await capture17(data.base,i),items=[];
 for(const x of data.obs.items){
   if(Number(x.at)>=cut||(await verify(x))>=cut)break;
   items.push({...x,parent:[...x.parent],receipt:Buffer.from(x.receipt).toString('base64')});
 }
 const h={...data.obs.h,count:items.length};
 const s={i,cut,modules:hashes,base,obs:{h,items}};
 s.report=await evaluate(unpack(s),cut);
 if(!i){
   s.history=summarize(history);
   s.replay=history.map(x=>({id:x.id,filed:x.filed,executed:x.executed,version:x.version,prob:x.prob,origin:x.origin,input:x.input,plan:x.simulation,y:x.y}));
 }
 return s;
}
export async function audit(s){
 const d=unpack(s);
 if(!Number.isInteger(s.i)||s.i<0||s.i>closes.length||s.i!==s.base.i||json(s.modules)!==json(hashes)||
    s.cut!==(s.i?closes[s.i-1]:cutoff(d))||s.obs.items.some(x=>Number(x.at)>=s.cut))throw Error('Bad reporting interval');
 await audit17(s.base);
 const r=await evaluate(d,s.cut);
 if(json(r)!==json(s.report)||r.journal.length!==s.obs.items.length)throw Error('Simulation report mismatch');
 if(!s.i&&(json(s.history)!==json(summarize(history))||json(s.replay)!==json(history.map(x=>({id:x.id,filed:x.filed,executed:x.executed,version:x.version,prob:x.prob,origin:x.origin,input:x.input,plan:x.simulation,y:x.y})))))throw Error('Replay mismatch');
 return r;
}
export function markdown(s){
 const t=s.i?s.report.summary:s.history;
 const a=t.policies,share=v=>v===0?'0.00%':bp(v);
 const decisions=s.i?s.report.rows.map(x=>({...x,plan:x.simulation})):s.replay;
 const lines=['# Phase 18 · '+(s.i?label(s.i):'Opening replay'),'',
   '[Twelve-way dashboard]('+SITE+'?simulation) · [Protocol](../PROTOCOL.md) · [Evidence]('+label(s.i)+'.json)','',
   (s.i?'Live observations through ':'Historical reconstruction recorded at ')+ISO(s.cut-1)+'.',
   s.i?'Only eligible stages with twelve matched forecasts contribute.':'Each scenario starts at the last known executed split. Reconstructed forecasts do not count toward live performance.','',
   'Scored stages · '+t.n+' · Releases · '+t.releases+' · Reversed stages · '+t.events+' · Distinct incidents · '+t.incidents+'. Warnings start at 4%. Lower Brier scores are better.','',
   '| Method | Brier | Alerts | Caught | Missed | False alarms | Incidents caught | Hours to signal |',
   '|---|---:|---:|---:|---:|---:|---:|---:|',
   ...t.results.map(x=>'| '+x.label+' | '+num(x.brier)+' | '+x.alerts+' | '+x.hits+' | '+x.misses+' | '+x.falseAlarms+' | '+x.incidents+' | '+(x.hours??'—')+' |'),'',
   '## Decision simulation','',
   'Advance · '+a.actions[0]+' · Stage · '+a.actions[1]+' · Hold · '+a.actions[2]+'. The three forecasts favored different actions on '+a.disagreements+' stages. Changing the assumptions changed the preferred action on '+a.sensitive+' stages.','',
   'The default cost of exposure is 24 times the cost of delay. The simulator assumes 75% of problems surface within 24 hours and a 2% false signal rate. A seven-day hold avoids new exposure. These are assumptions. Only the submitted rollout has an observed outcome.','',
   'Change in Brier score from Phase 17 · '+(t.delta==null?'unavailable':t.delta.toFixed(8))+' (lower is better). Phase 18 added '+t.extra+' correct warnings, lost '+t.lost+', added '+t.added+' false alarms and avoided '+t.avoided+'.','',
   '## Live evidence','',
   'Verified receipts including the opening record · '+s.report.journal.length+' · Coverage notices · '+s.report.issues.length+'. Missing evidence receives no score.','',
   ...s.report.issues.map(x=>'- '+x),'',
   '## Proposals','',
   '| Proposal | Starting share | Requested | Forecast | Default action | Initial share | D / E / K | Observed rollout |',
   '|---|---:|---:|---:|---|---:|---|---|',
   ...decisions.map(x=>{
     const p=x.plan,outcome=x.y==null?x.status:x.y?'Reversed':'No observed reversal';
     return '| [#'+x.id+'](https://dashboard.internetcomputer.org/proposal/'+x.id+') | '+
       (p?[share(x.input.start),share(x.input.target),bp(p.chance),actions[p.choice],share(p.initial[p.choice]),p.votes.map(v=>actions[v]).join(' / ')].join(' | '):'— | — | — | — | — | —')+
       ' | '+outcome+' |';
   }),''];
 return lines.join('\n');
}
