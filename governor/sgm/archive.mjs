import {audit as audit20,capture as capture20,unpack as unpack20,json,label,closes} from '../quorum/archive.mjs';
import {ISO,SITE} from '../trial/core.mjs';
import {history,validationStats} from './history.mjs';
import {hashes,verify} from './api.mjs';
import {evaluate,cutoff} from './score.mjs';
import {summarize} from './metrics.mjs';
export {json,label,closes};
export function unpack(s){
 return {base:unpack20(s.base),obs:{h:s.obs.h,items:s.obs.items.map(x=>({...x,receipt:Buffer.from(x.receipt,'base64')}))}};
}
export async function capture(data,i){
 const cut=i?closes[i-1]:cutoff(data);
 if(!cut||cut>cutoff(data))throw Error('Future cutoff');
 const base=await capture20(data.base,i),items=[];
 for(const x of data.obs.items){
   if(Number(x.at)>=cut||(await verify(x))>=cut)break;
   items.push({...x,parent:[...x.parent],sourceA:[...x.sourceA],sourceB:[...x.sourceB],receipt:Buffer.from(x.receipt).toString('base64')});
 }
 const h={...data.obs.h,count:items.length};
 const s={i,cut,modules:hashes,base,obs:{h,items}};
 s.report=await evaluate(unpack(s),cut);
 if(!i){
   s.history=summarize(history);s.validation=validationStats;
   s.replay=history;
 }
 return s;
}
export async function audit(s){
 const d=unpack(s);
 if(!Number.isInteger(s.i)||s.i<0||s.i>closes.length||s.i!==s.base.i||json(s.modules)!==json(hashes)||
    s.cut!==(s.i?closes[s.i-1]:cutoff(d))||s.obs.items.some(x=>Number(x.at)>=s.cut))throw Error('Bad reporting interval');
 await audit20(s.base);
 const r=await evaluate(d,s.cut);
 if(json(r)!==json(s.report)||r.journal.length!==s.obs.items.length)throw Error('Reviewer report mismatch');
 if(!s.i&&(json(s.history)!==json(summarize(history))||json(s.replay)!==json(history)||json(s.validation)!==json(validationStats)))throw Error('Replay mismatch');
 return r;
}
export function markdown(s){
 const r=s.report,historical=s.i===0,t=historical?s.history:r.summary,v=validationStats;
 const lines=['# Phase 21 · SSGI Governance Model · '+(historical?'Opening report':label(s.i)),'',
  '[Dashboard]('+SITE+'?sgm) · [Protocol](../PROTOCOL.md) · [Verified inputs]('+label(s.i)+'.json)','',
  'Cutoff '+ISO(s.cut)+'. SSGI operates one advisory reviewer. It cannot vote or deploy an upgrade.','',
  '## Live journal','',
  'Certified entries including opening · '+r.journal.length+' · Startup examples · '+r.samples.length+' · Live reviews · '+r.summary.records+
  ' · Matched · '+r.summary.n+' · Outcomes with complete follow-up · '+r.summary.scored+'.','',
  ...r.issues.map(t=>'Coverage notice · '+t),'',
  ...r.samples.map(x=>'- Startup test '+x.id+' · '+x.raw+' → '+x.call+' · '+x.output[6]+' tokens · '+x.steps+' calls · '+x.instructions+' instructions.'),'',
  '## '+(historical?'Historical replay':'Matched forward observations'),'',
  'Cases · '+t.n+' · Scored · '+t.scored+' · Releases · '+t.releases+' · Reversed stages · '+t.events+' · Incidents · '+t.incidents+'.','',
  '| Method | Proceed | Hold | Defer | Approval then reversal | Hold without reversal | Approval then execution failure |',
  '|---|---:|---:|---:|---:|---:|---:|',
  ...t.results.map(a=>'| '+[a.label,a.go,a.stop,a.defer,a.misses,a.extra,a.failed].join(' | ')+' |'),'',
  'A deferral also postpones an approval. Reversal labels require a seven-day window after execution. Rejected proposals have no rollout label. Unknown results remain unscored.',''];
 if(historical)lines.push('These 58 stages are excluded from live performance. Both reversed stages came from the same incident. The checks held both. The reviewer also held eight other stages and deferred five. There is no demonstrated improvement over checks.','',
  '## Synthetic validation','',
  'Training used 216 examples. On 72 separate cases the raw model matched '+v.area+' risk areas, '+v.check+' suggested checks and '+v.raw.right+' actions. These cases use the same templates as training.','',
  '| Policy | Correct actions | Proceed despite expected stop or deferral |','|---|---:|---:|',
  '| Model alone | '+v.raw.right+' | '+v.raw.unsafe+' |','| Original safeguards | '+v.original.right+' | '+v.original.unsafe+' |',
  '| Amended safeguards | '+v.call.right+' | '+v.call.unsafe+' |','',
  'The amended rule checks for explicit unresolved regression warnings. We added it after observing two misses. The last row reuses the test cases and cannot estimate future accuracy. See [the amendment](../DESIGN.md).','');
 lines.push('## Decisions','',
  '| Proposal | Area | Suggested check | Raw model | Reviewer | Checks | Phase 20 | Status |','|---|---|---|---|---|---|---|---|');
 for(const x of historical?s.replay:r.rows)lines.push('| [#'+x.id+'](https://dashboard.internetcomputer.org/proposal/'+x.id+') | '+
   [x.domain,x.check,x.raw,x.call,x.checks,x.panel,x.status].map(v=>v||'—').join(' | ')+' |');
 if(!historical&&!r.rows.length)lines.push('','No qualifying stages observed by this cutoff.');
 return lines.join('\n')+'\n';
}
