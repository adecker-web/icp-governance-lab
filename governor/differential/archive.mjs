import {ISO,SITE} from '../trial/core.mjs';
import {audit as audit12,capture as capture12,unpack as unpack12,json,label,closes} from '../regression/archive.mjs';
import {cutoff,evaluate} from './score.mjs';
import {hashes} from './api.mjs';
import {history} from './history.mjs';
import {bp,num,summarize} from './metrics.mjs';
export {json,label,closes};
export function unpack(s){
 return {base:unpack12(s.base),obs:{h:s.obs.h,items:s.obs.items.map(x=>({...x,receipt:Buffer.from(x.receipt,'base64')}))}};
}
export async function capture(data,i){
 const cut=i?closes[i-1]:cutoff(data);
 if(!cut||cut>cutoff(data))throw Error('Future cutoff');
 const base=await capture12(data.base,i);
 const h=data.obs.h;
 const items=data.obs.items.filter(x=>Number(x.seen)<cut&&x.example===!i).map(x=>{
   const item={...x,receipt:Buffer.from(x.receipt).toString('base64')};
   if(Number(x.score.at)>=cut)item.score={at:0};
   if(Number(x.recorded)>=cut){item.recorded=0;item.packet='';item.receipt='';item.flags=0;item.control=0}
   return item;
 });
 const s={i,cut,modules:hashes,base,obs:{h,items}};
 s.report=await evaluate(unpack(s),cut);
 if(!i)s.history=summarize(history);
 return s;
}
export async function audit(s){
 const d=unpack(s);
 if(!Number.isInteger(s.i)||s.i<0||s.i>closes.length||s.i!==s.base.i||json(s.modules)!==json(hashes)||
    s.cut!==(s.i?closes[s.i-1]:cutoff(d)))throw Error('Invalid cutoff');
 if(s.obs.items.some(x=>x.example!==!s.i||Number(x.seen)>=s.cut))throw Error('Wrong cohort');
 await audit12(s.base);
 const r=await evaluate(d,s.cut);
 if(json(r)!==json(s.report))throw Error('Differential audit mismatch');
 if(!s.i&&(r.examples.length!==13||r.examples.some(x=>!x.cert)||json(s.history)!==json(summarize(history))))throw Error('Opening checks');
 return r;
}
export function markdown(s){
 const t=s.i?s.report.summary:s.history;
 const row=x=>'| '+x.label+' | '+num(x.brier)+' | '+x.alerts+' | '+x.hits+' | '+x.misses+' | '+x.falseAlarms+' | '+x.incidents+' | '+(x.hours??'—')+' |';
 return ['# Phase 13 · '+(s.i?label(s.i):'Opening replay'),'',
 '[Dashboard]('+SITE+'?differential) · [Protocol](../PROTOCOL.md) · [Receipts]('+label(s.i)+'.json) · [Runtime measurements](../observations.json)','',
 (s.i?'Live observations through ':'Historical comparison recorded at ')+ISO(s.cut-1)+'.',
 s.i?'Only complete, matched stages contribute to scores.':'These are historical runs. All 13 version pairs were tested after the outcomes were known. No historical alert earns advance-warning credit.','',
 'Scored stages · '+t.n+' · Releases · '+t.releases+' · Reversed stages · '+t.events+' · Distinct incidents · '+t.incidents+'. Alerts start at 4%. Lower Brier scores are better.','',
 '| Method | Brier | Alerts | Caught | Missed | False alarms | Incidents caught | Hours to signal |',
 '|---|---:|---:|---:|---:|---:|---:|---:|',...t.results.map(row),'',
 '## Additional controls','',
 'The fixed two-test selector caught '+t.fixed.hits+' stages and raised '+t.fixed.falseAlarms+' false alarms. Its Brier score was '+num(t.fixed.brier)+'. The earlier technical checks alone caught '+t.rules.hits+' with '+t.rules.falseAlarms+' false alarms.','',
 'The differential tests increased risk on '+t.elevated+' stages. They caught '+t.newlyCaught+' additional reversed stages and added '+t.newFalseAlarms+' false alarms relative to Phase 12.',
 s.i?'An investigation is required before interpreting a difference as a defect.':'Both historical warnings originated in Phase 12. No additional difference met the Phase 13 threshold. The isolated [synthetic challenge](../challenge.json) is excluded.','',
 '## Coverage','',
 s.report.queue.length+' live release candidates, '+s.report.rows.length+' rollout stages, '+s.report.issues.length+' coverage notices. Unavailable pairs receive no score.','',
 ...(s.i?s.report.rows.map(x=>'- [#'+x.id+'](https://dashboard.internetcomputer.org/proposal/'+x.id+') · '+x.status+' · '+x.prob.map(bp).join(' / ')):
 s.report.examples.map(x=>'- [Election #'+x.id+'](https://dashboard.internetcomputer.org/proposal/'+x.id+') · sealed '+ISO(x.cert))), ''].join('\n');
}
