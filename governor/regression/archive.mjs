import {learn} from './learning.mjs';
import {ISO,SITE} from '../trial/core.mjs';
import {audit as audit11,capture as capture11,unpack as unpack11,json,label,closes} from '../rollback/archive.mjs';
import {cutoff,evaluate} from './score.mjs';
import {hashes} from './api.mjs';
import {history} from './history.mjs';
import {bp,num,summarize} from './metrics.mjs';
export {json,label,closes};
export function unpack(s){
 return {base:unpack11(s.base),obs:{h:s.obs.h,items:s.obs.items.map(x=>({...x,receipt:Buffer.from(x.receipt,'base64')}))}};
}
export async function capture(data,i){
 const cut=i?closes[i-1]:cutoff(data);
 if(!cut||cut>cutoff(data))throw Error('Future cutoff');
 const base=await capture11(data.base,i);
 const h=data.obs.h;
 const items=data.obs.items.filter(x=>Number(x.seen)<cut&&x.example===!i).map(x=>{
   const item={...x,receipt:Buffer.from(x.receipt).toString('base64')};
   if(Number(x.score.at)>=cut){item.score={at:0};item.chance=0;item.receipt='';item.action='Pending';item.tests=[];item.forced=false}
   return item;
 });
 const s={i,cut,modules:hashes,base,obs:{h,items}};
 s.report=await evaluate(unpack(s),cut);
 s.training=learn(s.report.rows,cut);
 if(!i)s.history=summarize(history);
 return s;
}
export async function audit(s){
 const d=unpack(s);
 if(!Number.isInteger(s.i)||s.i<0||s.i>closes.length||s.i!==s.base.i||json(s.modules)!==json(hashes)||
    s.cut!==(s.i?closes[s.i-1]:cutoff(d)))throw Error('Invalid cutoff');
 if(s.obs.items.some(x=>x.example!==!s.i||Number(x.seen)>=s.cut))throw Error('Wrong cohort');
 await audit11(s.base);
 const r=await evaluate(d,s.cut);
 if(json(r)!==json(s.report)||json(s.training)!==json(learn(r.rows,s.cut)))throw Error('Regression audit mismatch');
 if(!s.i&&(r.examples.length!==9||r.examples.some(x=>!x.cert)||json(s.history)!==json(summarize(history))))throw Error('Opening checks');
 return r;
}
export function markdown(s){
 const t=s.i?s.report.summary:s.history;
 const row=x=>'| '+x.label+' | '+num(x.brier)+' | '+x.alerts+' | '+x.hits+' | '+x.misses+' | '+x.falseAlarms+' | '+x.incidents+' | '+(x.hours??'—')+' |';
 return ['# Phase 12 · '+(s.i?label(s.i):'Opening replay'),'',
 '[Dashboard]('+SITE+'?regression) · [Protocol](../PROTOCOL.md) · [Receipts]('+label(s.i)+'.json)','',
 (s.i?'Live observations through ':'Historical replay recorded at ')+ISO(s.cut-1)+'.',
 s.i?'Only mature, matched forecasts made before the NNS decision are scored.':
 'The known incident and previous false alarms informed the design. The nine on-engine demonstrations have no live prediction credit.','',
 t.n+' stages across '+t.releases+' versions. '+t.events+' reversed stages from '+t.incidents+' distinct '+(t.incidents===1?'incident':'incidents')+'. Warnings start at 4%. Lower Brier scores indicate smaller probability errors.','',
 '| Forecast | Brier | Alerts | Caught | Missed | False alarms | Incidents caught | Hours to first observed signal |',
 '|---|---:|---:|---:|---:|---:|---:|---:|',...t.results.map(row),'',
 '## Differential tests','',
 'Stages with a new test rejection · '+t.regressions+'. Stages requiring a mandatory check · '+t.forced+'. Earlier alerts moved to the watchlist · '+t.suppressed+'. Reversed stages lost to that filter · '+t.lost+'.','',
 'Without language inference, the same source and deployment checks caught '+t.rules.hits+' reversed stages and raised '+t.rules.falseAlarms+' false alarms. The control Brier score was '+num(t.rules.brier)+'.','',
 '## Coverage and learning','',
 s.report.rows.length+' live stages, '+s.report.unlinked.length+' unlinked records and '+s.report.issues.length+' coverage flags. The candidate calibration uses '+s.training.releaseCount+' distinct live versions. The deployed model stays frozen.','',
 ...(s.i?s.report.rows.map(x=>'- [#'+x.id+'](https://dashboard.internetcomputer.org/proposal/'+x.id+') · '+x.status+' · '+x.action+' · '+x.prob.map(bp).join(' / ')):
 s.report.examples.map(x=>'- [#'+x.id+'](https://dashboard.internetcomputer.org/proposal/'+x.id+') · demonstration sealed '+ISO(x.cert))), ''].join('\n');
}
