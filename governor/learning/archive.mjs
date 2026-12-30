import {audit as audit16,capture as capture16,unpack as unpack16,json,label,closes} from '../council/archive.mjs';
import {ISO,SITE} from '../trial/core.mjs';
import {history,updates} from './history.mjs';
import {hashes,verify} from './api.mjs';
import {evaluate,cutoff} from './score.mjs';
import {summarize,bp,num} from './metrics.mjs';
import {groups} from './model.mjs';
export {json,label,closes};
export function unpack(s){
 return {base:unpack16(s.base),obs:{h:s.obs.h,items:s.obs.items.map(x=>({...x,receipt:Buffer.from(x.receipt,'base64')}))}};
}
export async function capture(data,i){
 const cut=i?closes[i-1]:cutoff(data);
 if(!cut||cut>cutoff(data))throw Error('Future cutoff');
 const base=await capture16(data.base,i),items=[];
 for(const x of data.obs.items){
   if(Number(x.at)>=cut||(await verify(x))>=cut)break;
   items.push({...x,parent:[...x.parent],used:Array.from(x.used,String),receipt:Buffer.from(x.receipt).toString('base64')});
 }
 const h={...data.obs.h,count:items.length,releases:items.filter(x=>Number(x.kind)===2).length};
 const s={i,cut,modules:hashes,base,obs:{h,items}};
 s.report=await evaluate(unpack(s),cut);
 if(!i){
   s.history=summarize(history);
   s.replay=history.map(x=>({id:x.id,filed:x.filed,executed:x.executed,version:x.version,prob:x.prob,model:x.model,y:x.y}));
 }
 return s;
}
export async function audit(s){
 const d=unpack(s);
 if(!Number.isInteger(s.i)||s.i<0||s.i>closes.length||s.i!==s.base.i||json(s.modules)!==json(hashes)||
    s.cut!==(s.i?closes[s.i-1]:cutoff(d))||s.obs.items.some(x=>Number(x.at)>=s.cut))throw Error('Bad reporting interval');
 await audit16(s.base);
 const r=await evaluate(d,s.cut);
 if(json(r)!==json(s.report)||r.journal.length!==s.obs.items.length)throw Error('Learning report mismatch');
 if(!s.i&&(json(s.history)!==json(summarize(history))||json(s.replay)!==json(history.map(x=>({id:x.id,filed:x.filed,executed:x.executed,version:x.version,prob:x.prob,model:x.model,y:x.y})))))throw Error('Replay mismatch');
 return r;
}
export function markdown(s){
 const t=s.i?s.report.summary:s.history;
 const lines=['# Phase 17 · '+(s.i?label(s.i):'Opening replay'),'',
   '[Eleven-way dashboard]('+SITE+'?learning) · [Protocol](../PROTOCOL.md) · [Evidence]('+label(s.i)+'.json)','',
   (s.i?'Live observations through ':'Historical reconstruction recorded at ')+ISO(s.cut-1)+'.',
   s.i?'Only eligible stages with eleven matched forecasts contribute.':'Each forecast uses only simulated updates that would have matured before the first filing for its release. The reconstruction earns no live credit.','',
   'Scored stages · '+t.n+' · Releases · '+t.releases+' · Reversed stages · '+t.events+' · Distinct incidents · '+t.incidents+'. Warnings start at 4%. Lower Brier scores are better.','',
   '| Method | Brier | Alerts | Caught | Missed | False alarms | Incidents caught | Hours to signal |',
   '|---|---:|---:|---:|---:|---:|---:|---:|',
   ...t.results.map(x=>'| '+x.label+' | '+num(x.brier)+' | '+x.alerts+' | '+x.hits+' | '+x.misses+' | '+x.falseAlarms+' | '+x.incidents+' | '+(x.hours??'—')+' |'),'',
   '## Changes from Phase 16','',
   'The learner changed '+t.changed+' forecasts. It moved '+t.better+' closer to the observed outcome and '+t.worse+' farther away. It added '+t.extra+' correct warnings, lost '+t.lost+', added '+t.added+' false alarms and avoided '+t.avoided+'.','',
   '## Live evidence','',
   'The journal contains '+s.report.journal.length+' verified receipts, including the opening record. It contains '+s.report.updates.length+' live training updates. There are '+s.report.issues.length+' coverage notices. Missing evidence receives no score.','',
   ...s.report.issues.map(x=>'- '+x),
   ...(s.i?s.report.rows.map(x=>'- [#'+x.id+'](https://dashboard.internetcomputer.org/proposal/'+x.id+') · '+x.status+' · '+x.prob.map(bp).join(' / ')):
     ['## Historical rehearsal','','The '+updates.length+' release outcomes below are isolated from live training. Each release counts at most once.','']),
   ...(s.i?s.report.updates:updates).map(x=>'- [#'+x.id+'](https://dashboard.internetcomputer.org/proposal/'+x.id+') · '+groups[x.band]+' · '+ISO(x.at)+' · '+(x.y?'Reversed':'No observed reversal')),''];
 return lines.join('\n');
}
