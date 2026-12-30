import {ISO,SITE} from '../trial/core.mjs';
import {audit as audit10,capture as capture10,unpack as unpack10,json,label,closes} from '../evidence/archive.mjs';
import {cutoff,evaluate} from './score.mjs';
import {hashes} from './api.mjs';
import {history} from './history.mjs';
import {bp,num,summarize} from './metrics.mjs';
export {json,label,closes};
export function unpack(s){
 return {base:unpack10(s.base),obs:{h:s.obs.h,items:s.obs.items.map(x=>({...x,receipt:Buffer.from(x.receipt,'base64')}))}};
}
export async function capture(data,i){
 const cut=i?closes[i-1]:cutoff(data);
 if(!cut||cut>cutoff(data))throw Error('Future cutoff');
 const base=await capture10(data.base,i);
 const h={...data.obs.h,notices:data.obs.h.notices.filter(x=>Number(x.at)<cut)};
 const items=data.obs.items.filter(x=>Number(x.seen)<cut&&x.example===!i).map(x=>{
   const item={...x,receipt:Buffer.from(x.receipt).toString('base64')};
   if(Number(x.score.at)>=cut){item.score={at:0};item.chance=0;item.receipt=''}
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
 await audit10(s.base);
 const r=await evaluate(d,s.cut);
 if(json(r)!==json(s.report))throw Error('Rollback audit mismatch');
 if(!s.i&&(r.examples.length!==4||r.examples.some(x=>!x.early)||json(s.history)!==json(summarize(history))))throw Error('Opening checks');
 return r;
}
export function markdown(s){
 const t=s.i?s.report.summary:s.history;
 const present=(x)=>'| '+x.label+' | '+num(x.brier)+' | '+x.alerts+' | '+x.hits+' | '+x.misses+' | '+x.falseAlarms+' | '+x.incidents+' | '+(x.hours??'—')+' |';
 return ['# Phase 11 · '+(s.i?label(s.i):'Opening replay'),'',
 '[Dashboard]('+SITE+'?rollback) · [Protocol](../PROTOCOL.md) · [Receipts]('+label(s.i)+'.json)','',
 (s.i?'Live filings only through ':'Historical reconstruction only. Opening check at ')+ISO(s.cut-1)+'.',
 s.i?'Forecasts require matching records before the decision. The most recent stages can still be pending.':
 'The November incident informed this design. Its case study is excluded from the prospective trial. No retrospective lead time is claimed.','',
 t.n+' mature stages across '+t.releases+' versions. '+t.events+' reversed stages from '+t.incidents+' distinct '+(t.incidents===1?'incident':'incidents')+'. The warning threshold is 4%. Lower Brier scores indicate less probability error.','',
 '| Method | Brier | Alerts | Caught | Missed | False alarms | Incidents caught | Hours to first observed signal |',
 '|---|---:|---:|---:|---:|---:|---:|---:|',...t.results.map(present),'',
 '## What the language step added','',
 'Without language inference, the same evidence produced '+t.rules.hits+' hits and '+t.rules.falseAlarms+' false alarms. Its Brier score was '+num(t.rules.brier)+'. The LLM changed '+t.changed+' estimates, improving '+t.helped+' and worsening '+t.hurt+'.','',
 '## Coverage','',s.report.rows.length+' live stages under review. '+s.report.unlinked.length+' unmatched Phase 11 records. '+s.report.missing.length+' Phase 9 records missing from the prior comparison. '+s.report.issues.length+' coverage flags. See the JSON file for evidence and diagnostics.','',
 ...(s.i?s.report.rows.map(x=>'- [#'+x.id+'](https://dashboard.internetcomputer.org/proposal/'+x.id+') · '+x.status+' · '+x.prob.map(bp).join(' / ')):
 s.report.examples.map(x=>'- [#'+x.id+'](https://dashboard.internetcomputer.org/proposal/'+x.id+') · historical demonstration sealed '+ISO(x.early))), ''].join('\n');
}
