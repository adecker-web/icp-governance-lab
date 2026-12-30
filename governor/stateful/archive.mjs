import {learn} from './learning.mjs';
import {ISO,SITE} from '../trial/core.mjs';
import {audit as audit14,capture as capture14,unpack as unpack14,json,label,closes} from '../adaptive/archive.mjs';
import {cutoff,evaluate} from './score.mjs';
import {hashes} from './api.mjs';
import {history} from './history.mjs';
import {bp,num,summarize} from './metrics.mjs';
export {json,label,closes};
export function unpack(s){
 return {base:unpack14(s.base),obs:{h:s.obs.h,items:s.obs.items.map(x=>({...x,receipt:Buffer.from(x.receipt,'base64')}))}};
}
export async function capture(data,i){
 const cut=i?closes[i-1]:cutoff(data);
 if(!cut||cut>cutoff(data))throw Error('Future cutoff');
 const base=await capture14(data.base,i);
 const h=data.obs.h;
 const items=data.obs.items.filter(x=>Number(x.seen)<cut&&x.example===!i).map(x=>{
   const item={...x,receipt:Buffer.from(x.receipt).toString('base64')};
   if(Number(x.score.at)>=cut)item.score={at:0};
   if(Number(x.recorded)>=cut){item.recorded=0;item.packet='';item.receipt='';item.flags=0;item.control=0}
   return item;
 });
 const s={i,cut,modules:hashes,base,obs:{h,items}};
 s.report=await evaluate(unpack(s),cut);
 s.learning=learn(s.report.rows,cut);
 if(!i)s.history=summarize(history);
 return s;
}
export async function audit(s){
 const d=unpack(s);
 if(!Number.isInteger(s.i)||s.i<0||s.i>closes.length||s.i!==s.base.i||json(s.modules)!==json(hashes)||
    s.cut!==(s.i?closes[s.i-1]:cutoff(d)))throw Error('Invalid cutoff');
 if(s.obs.items.some(x=>x.example!==!s.i||Number(x.seen)>=s.cut))throw Error('Wrong cohort');
 await audit14(s.base);
 const r=await evaluate(d,s.cut);
 if(json(r)!==json(s.report)||json(s.learning)!==json(learn(r.rows,s.cut)))throw Error('Stateful audit mismatch');
 if(!s.i&&(r.examples.length!==13||r.examples.some(x=>!x.cert)||json(s.history)!==json(summarize(history))))throw Error('Opening checks');
 return r;
}
export function markdown(s){
 const t=s.i?s.report.summary:s.history;
 const row=x=>'| '+x.label+' | '+num(x.brier)+' | '+x.alerts+' | '+x.hits+' | '+x.misses+' | '+x.falseAlarms+' | '+x.incidents+' | '+(x.hours??'—')+' |';
 const head=['| Method | Brier | Alerts | Caught | Missed | False alarms | Incidents caught | Hours to signal |',
   '|---|---:|---:|---:|---:|---:|---:|---:|'];
 return ['# Phase 15 · '+(s.i?label(s.i):'Opening replay'),'',
 '[Dashboard]('+SITE+'?stateful) · [Protocol](../PROTOCOL.md) · [Receipts]('+label(s.i)+'.json) · [Sequence traces](../observations.json)','',
 (s.i?'Live observations through ':'Historical reconstruction recorded at ')+ISO(s.cut-1)+'.',
 s.i?'Only eligible stages with nine matched forecasts contribute.':'We ran 156 isolated sequences across 13 version pairs after the outcomes were known. These examples earn no advance-warning credit.','',
 'Scored stages · '+t.n+' · Releases · '+t.releases+' · Reversed stages · '+t.events+' · Distinct incidents · '+t.incidents+'. Alerts start at 4%. Lower Brier scores are better.','',
 ...head,...t.results.map(row),'','## What changed?','',
 'Compared with Phase 14, Phase 15 caught '+t.newlyCaught+' additional reversed stages and added '+t.newFalseAlarms+' false alarms. It missed '+t.missedFromPrior+' reversed stages that Phase 14 caught.',
 'The generated sequence differed with all standard checks clear on '+t.sequenceOnly+' stages. On '+t.exclusive+' of those, the matched order also stayed clear.','',
 '## Controls','',...head,...[t.rules,t.allOnly,t.ordered,t.guard].map(row),'',
 'Both Phase 15 plans prepare all three fields before upgrading. The fixed order has the same actions, repetitions, upgrade position and workload size. The [planted application changes](../challenge.json) are excluded.','',
 '## Coverage','',
 s.report.queue.length+' live elections, '+s.report.rows.length+' rollout stages and '+s.report.issues.length+' coverage notices. Missing evidence receives no score.',
 s.learning.releases+' distinct live releases contributed to the offline calibration estimate. The active model stays frozen.','',
 ...(s.i?s.report.rows.map(x=>'- [#'+x.id+'](https://dashboard.internetcomputer.org/proposal/'+x.id+') · '+x.status+' · '+x.prob.map(bp).join(' / ')):
 s.report.examples.map(x=>'- [Election #'+x.id+'](https://dashboard.internetcomputer.org/proposal/'+x.id+') · sealed '+ISO(x.cert))), ''].join('\n');
}
