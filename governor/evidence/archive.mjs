import {ISO,SITE,closes,periods} from '../trial/core.mjs';
import {cutoff,evaluate} from './score.mjs';
import {hashes} from './api.mjs';
import {hashes as phase9} from '../predict/api.mjs';
import {history} from './history.mjs';
import {num,bp,summarize} from './metrics.mjs';
export {closes};
export const label=i=>i===0?'opening':i===14?'settlement':periods[i-1].name;
export const json=x=>JSON.stringify(x,(_,v)=>typeof v==='bigint'?String(v):ArrayBuffer.isView(v)?Array.from(v):v,2)+'\n';
const visible=(t,cut)=>Number(t)>0&&Number(t)<cut;
const modules={...phase9,...hashes};
const decode=s=>({h:s.h,items:s.items.map(x=>({...x,early:Buffer.from(x.early,'base64'),slow:Buffer.from(x.slow,'base64')}))});
export function unpack(s){return {ev:decode(s.ev),p9:decode(s.p9)}}
export async function capture(data,i){
 const cut=i?closes[i-1]:cutoff(data);
 if(!cut||cut>cutoff(data))throw Error('Future cutoff');
 function slice(source,old){
   const h={...source.h};
   if(old){
     h.alerts=h.alerts.filter(x=>visible(x.seen,cut)&&visible(x.at,cut));
     h.daily=h.daily.filter(x=>visible(x.at,cut));
   }
   const items=source.items.filter(x=>visible(x.issued,cut)&&(i?!x.example:!old&&x.example)).map(x=>{
     const r={...x,early:Buffer.from(x.early).toString('base64'),slow:Buffer.from(x.slow).toString('base64')};
     if(!visible(r.decided,cut)||(old&&!visible(r.observedDecision,cut)))r.decided=0;
     if(!Number(r.decided)||!visible(r.failed,cut)||(old&&!visible(r.resolvedAt,cut)))r.failed=0;
     if(!Number(r.decided)||!visible(r.executed,cut)||(old&&!visible(r.resolvedAt,cut)))r.executed=0;
     r.status=!Number(r.decided)?1:Number(r.failed)?5:Number(r.executed)?4:r.status===2?2:3;
     if(old){
       if(!Number(r.decided))r.observedDecision=0;
       if(!Number(r.failed)&&!Number(r.executed))r.resolvedAt=0;
     }
     if(!visible(r.score.at,cut)){
       r.score={at:0};r.call='Abstain';r.slow='';
       if(old)r.explanation='Pending review';
       else {r.combined=0;r.combinedReverse=0}
     }
     return r;
   });
   return {h,items};
 }
 const s={i,cut,modules,ev:slice(data.ev,false),p9:slice(data.p9,true)};
 // The journal can contain a later certificate. Eligibility always uses its certified time.
 s.report=await evaluate(unpack(s),cut);
 if(!i)s.history=summarize(history);
 return s;
}
export async function audit(s){
 if(!Number.isInteger(s.i)||s.i<0||s.i>closes.length||json(s.modules)!==json(modules)||
    s.cut!==(s.i?closes[s.i-1]:cutoff(s)))throw Error('Invalid publication');
 if(s.ev.items.some(x=>x.example!==(s.i===0)||!visible(x.issued,s.cut))||
    s.p9.items.some(x=>x.example||!s.i||!visible(x.issued,s.cut)))throw Error('Wrong cohort');
 const r=await evaluate(unpack(s),s.cut);
 if(json(r)!==json(s.report)||r.issues.some(x=>x.startsWith('Invalid receipt')))throw Error('Forecast verification failed');
 if(!s.i&&(r.examples.length!==6||r.examples.some(x=>!x.early||!x.slow)||json(s.history)!==json(summarize(history))))throw Error('Opening receipts missing');
 return r;
}
function table(name,t){
 return ['## '+name,'',t.n+' matched cases. Alert threshold '+bp(t.edge)+'. Lower Brier scores mean smaller probability errors.','',
  '| Method | Brier score | Alerts | Hits | Misses | False alarms | Mean forecast |',
  '|---|---:|---:|---:|---:|---:|---:|',
  ...t.results.map((m,i)=>'| '+[String.fromCharCode(65+i)+' · '+m.label,num(m.brier),m.alerts,m.hit,m.missed,m.falseAlarms,bp(m.average)].join(' | ')+' |'),
  '', 'Adding the language model changed '+t.changes+' estimates, improving '+t.helped+' and worsening '+t.hurt+'.',''];
}
export function markdown(s){
 const r=s.report,i=s.i,t=i?r.summary:s.history;
 return ['# Evidence-based governor · '+(i?'Through '+ISO(s.cut):'Opening comparison'),'',
 '[Dashboard]('+SITE+'?evidence) · [Evidence and certificates]('+label(i)+'.json) · [Protocol](../PROTOCOL.md)','',
 'Observation began '+ISO(Number(s.ev.h.opened))+'. These forecasts have no voting authority.','',
 i?'Live comparisons include only common, verified predictions issued before the NNS decision and original deadline. '+r.rows.length+' in scope, '+r.matched+' timely and decided, '+r.missing.length+' absent from Phase 10. '+r.agree+' of '+r.calls+' directional calls agreed with the NNS.':
 'These are exploratory historical results. The design team knew the incidents. Six demonstrations have twelve IC receipts. No replay counts toward the live trial.','',
 ...table('Execution failure within seven days of adoption',t.failure),
 ...table('Reversal within seven days of execution',t.reversal),
 'Reversing proposals observed in the scored sample — '+t.reversal.incidents+'. A single rollback can affect multiple stages.','',
 ...(i?[]:['The added warning on [#144987](https://dashboard.internetcomputer.org/proposal/144987) was a false alarm for execution failure. The rollback itself executed successfully.','']),
 '## '+(i?'Live record':'On-engine examples'),'',
 '| Proposal | A | B | C | D | Recommendation | Outcome | Status |',
 '|---|---:|---:|---:|---:|---|---|---|',
 ...(i?r.rows:r.examples).map(x=>'| '+['[#'+x.id+'](https://dashboard.internetcomputer.org/proposal/'+x.id+')',...x.failure.prob.map(bp),x.call,x.outcome,x.status].join(' | ')+' |'),
 '', 'A is the historical rate. B is Phase 9. C uses network state. D adds a language review. Individual case columns show execution risk.','',
 'Health warnings at publication — '+r.issues.length+'. The audit data includes coverage, calibration bins and measured language instructions.',''].join('\n');
}
