import {audit as audit19,capture as capture19,unpack as unpack19,json,label,closes} from '../veto/archive.mjs';
import {ISO,SITE} from '../trial/core.mjs';
import {history} from './history.mjs';
import {hashes,verify} from './api.mjs';
import {evaluate,cutoff} from './score.mjs';
import {summarize,afterVeto} from './metrics.mjs';
export {json,label,closes};
export function unpack(s){
 return {base:unpack19(s.base),obs:{h:s.obs.h,items:s.obs.items.map(x=>({...x,receipt:Buffer.from(x.receipt,'base64')}))}};
}
export async function capture(data,i){
 const cut=i?closes[i-1]:cutoff(data);
 if(!cut||cut>cutoff(data))throw Error('Future cutoff');
 const base=await capture19(data.base,i),items=[];
 for(const x of data.obs.items){
   if(Number(x.at)>=cut||(await verify(x))>=cut)break;
   items.push({...x,parent:[...x.parent],seed:[...x.seed],seals:x.seals.map(t=>[...t]),receipt:Buffer.from(x.receipt).toString('base64')});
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
 await audit19(s.base);
 const r=await evaluate(d,s.cut);
 if(json(r)!==json(s.report)||r.journal.length!==s.obs.items.length)throw Error('Router report mismatch');
 if(!s.i&&(json(s.history)!==json(summarize(history))||json(s.replay)!==json(history)))throw Error('Replay mismatch');
 return r;
}
export function markdown(s){
 const t=s.i?s.report.summary:s.history,rows=s.i?s.report.rows:s.replay;
 const fmt=v=>v==null?'—':Math.round(v);
 return ['# Phase 20 · '+(s.i?label(s.i):'Opening replay'),'',
   '[Seven-reviewer dashboard]('+SITE+'?quorum) · [Protocol](../PROTOCOL.md) · [Audit data]('+label(s.i)+'.json)','',
   (s.i?'Live observations through ':'Exploratory replay recorded at ')+ISO(s.cut-1)+'.',
   s.i?'Committed votes enter the comparison only after a verified reveal and NNS decision.':
     'Every archived case was executed. Replay results are excluded from the live trial. There are no measurements of historical commitment time or instruction cost.','',
   '**Independent operator requirement unmet.** SSGI controls all eight candidates. The seven selected reviewers draw on four algorithm families. No panel can authorize a deployment.','',
   'Matched panels · '+t.n+' · Split panels · '+t.split+' · Decisions that change under another rotation · '+t.sensitive+'.',
   'Seven-day outcomes · '+t.scored+' · Reversed stages · '+t.events+' · Incidents · '+t.incidents+' · Releases · '+t.releases+'.','',
   '| Policy | Proceed | Stop | Approval then reversal | Distinct incidents missed | Hold without reversal | Approval then execution failure |',
   '|---|---:|---:|---:|---:|---:|---:|',
   ...t.results.map(x=>'| '+[x.label,x.proceed,x.stop,x.misses,x.incidents,x.holds,x.failed].join(' | ')+' |'),'',
   'The panel differed from checks on '+t.vsChecks+' stages and from Phase 19 AI on '+t.changed+'. The NNS proxy blocked '+t.vetoes+' approvals. The independent policy would hold '+t.strictHolds+' stages on safety grounds and defer '+t.deferred+'.','',
   'A rejected proposal has no observed rollout outcome. The last two reversal measures require complete follow-up. A hold without reversal may represent delay. It cannot establish an alternative outcome.','',
   '## Live evidence','',
   'Verified receipts including opening · '+s.report.journal.length+' · Coverage notices · '+s.report.issues.length+' · Awaiting reveal · '+s.report.summary.waiting+'.',
   'Mean seconds before decision · '+fmt(s.report.summary.wait)+' · Mean local panel and commitment instructions · '+fmt(s.report.summary.instructions)+'. A dash indicates no measurement.','',
   ...s.report.issues.map(x=>'- '+x),'',
   '## Panels','',
   'Reviewer numbers follow the [published roster](../README.md). P means proceed, H means hold, and a dash marks the reserve. Rotation counts give the number of panels that would proceed out of eight possible draws.','',
   '| Proposal | Votes 1–8 | Approvals | Approving families | Research call | Independent rule | Reason | Proceed rotations | With veto | Observed result |',
   '|---|---|---:|---:|---|---|---|---:|---|---|',
   ...rows.map(x=>{
      const p=x.plan,marks=p?Array.from({length:8},(_,k)=>k===x.omit?'–':p.votes[p.members.indexOf(k)]?'P':'H').join(' '):'Sealed or unavailable';
      return '| [#'+x.id+'](https://dashboard.internetcomputer.org/proposal/'+x.id+') | '+
        [marks,p?.approvals??'—',p?.support??'—',p?.call||'—',p?.strict||'—',p?.reason||x.status,
         p?x.alternatives.filter(v=>v==='Proceed').length:'—',afterVeto(x),x.ready?x.y?'Reversed':'No observed reversal':x.status].join(' | ')+' |';
   }),''].join('\n');
}
