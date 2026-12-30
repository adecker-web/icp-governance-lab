import {closes,ISO,SITE,pad,END} from '../trial/core.mjs';
import {OPEN,audit,csv} from './core.mjs';
import {signal} from './transition.mjs';
const label=i=>i===14?'settlement':i?'week-'+pad(i):'opening';
const link=id=>'[#'+id+'](https://dashboard.internetcomputer.org/proposal/'+id+')';
const names={phase5:'Phase 5',rules:'Rules alone',phase4:'Phase 4',always:'Always support'};
function body(view,n){
 const {rows,totals:t,cut}=view;
 const cases=rows.filter(r=>r.status==='Disagreed'||signal(r.test)||r.event==='Failed'||r.changed);
 const m=t.transitions;
 return ['# Phase 6 · Decision evidence','',
   '[Dashboard]('+SITE+'?impact) · [Registration](../PROTOCOL.md) · [Offline review](../README.md) · [Records]('+label(n)+'.csv)','',
   '**'+(n===14?'Settlement':n?'Through week '+n:'Opening boundary')+'** · Cumulative observations from '+ISO(OPEN)+' to '+ISO(cut)+' (exclusive).',
   'Enrollment ends at '+ISO(END)+'. The live dashboard may have newer information. Historical examples never enter this table.','',
   '## Decisions','',
   t.observed+' observed, '+t.timely+' timely model reviews, '+t.late+' late or unclear and '+t.noModel+' without a model review. '+t.unlinked+' lack a linked NNS record.',
   '',t.support+' support, '+t.reject+' reject and '+t.abstain+' abstain. '+t.pending+' timely reviews have a pending NNS result. '+t.motions+' timely motions, '+t.motionCalls+' with a direction and '+t.motionDisagreements+' disagreements.',
   '',t.agreements+' agreements and **'+t.disagreements+' disagreements**. The model opposed '+t.againstAdoption+' adoptions and supported '+t.againstRejection+' rejections. No rejected action has an observable execution under this proposal.',
   '',t.changed+' calls differed from the rules alone out of '+t.rulesDirectional+' directional rules calls. The model can withhold those calls. It cannot reverse their direction.',
   '','**Independent judgment is pending.** '+(t.disagreements?'All '+t.disagreements+' disagreements are unresolved by this automated report. The possible preference share spans 0–100%.':'No disagreement to adjudicate. There is no preference percentage.')+' No execution event by itself decides which choice was better.',
   '','## Seven-day outcome check','',
   t.adoptedActions+' adopted actions with a timely Phase 5 review. '+t.executed+' executed, '+t.failed+' failed, '+t.follow+' still in follow-up, '+t.missing+' without a terminal observation, '+t.conflict+' conflicting and '+t.outside+' outside the window.',
   '',t.paired+' have a known seven-day outcome and two timely reviews. Count the same actions in every row. Separate abstentions from warnings.','',
   '| Policy | Rejected / failed | Supported / failed | Abstained / failed | Rejected / executed | Supported / executed | Abstained / executed |',
   '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
   ...Object.entries(t.matrix).map(([k,v])=>'| '+[names[k],...[v.failed,v.executed].flatMap(z=>[z.Reject,z.Support,z.Abstain])].join(' | ')+' |'),
   '','## Separate transition check','',
   m.observed+' observed Standard Engine changes, '+m.screened+' timely with a usable check. '+m.flagged+' flags, of which '+m.failed+' failed and '+m.executed+' executed within the full window. '+m.missedFailures+' failures with no flag. Missing evidence is unknown. Inspect exact reasons and missing history before interpretation.',
   '','## Cases to investigate','',
   'The list includes every disagreement, model change to a rule, observed in-window failure and transition alert. The complete CSV includes the controls.','',
   ...(cases.length?['| Proposal | Phase 5 | Rules | NNS | Comparison | Seven days | State check |','| --- | --- | --- | --- | --- | --- | --- |',
     ...cases.map(x=>'| '+[link(x.id),x.phase5,x.rules,x.nns,x.status,x.event,x.test||'—'].join(' | ')+' |')]:['No qualifying cases at this cutoff.']),''].join('\n');
}
export function files({a,b,actions,notes=[]},n,previous=-1){
 if(!Number.isInteger(n)||n<0||n>14||!Number.isInteger(previous)||previous>n||previous< -1)throw Error('Invalid reporting period');
 const result={};
 for(let i=Math.max(0,previous+1);i<=n;i++){
   const view=audit(a,b,actions,i?closes[i-1]:OPEN);
   const name=label(i),md=body(view,i);
   result[name+'.md']=md;
   result[name+'.csv']=csv(view.rows);
   if(i===n){
     result['latest.json']=JSON.stringify({publication:i,cutoff:ISO(view.cut),totals:view.totals,notes},null,2)+'\n';
     result['README.md']=[md,'## Collection and interpretation','',
       ...(notes.length?notes.map(s=>'- '+s):['No collection warning at publication.']),
       '','Snapshot totals use the recorded observation times. State checks are computed at publication from the stored packet and a separate NNS action lookup. They are diagnostic and have no independent pre-vote timestamp. Execution does not measure service quality or public benefit.',
       '','## Archived cutoffs','',...Array.from({length:n+1},(_,j)=>'- ['+label(j)+']('+label(j)+'.md) · [CSV]('+label(j)+'.csv)'),''].join('\n');
   }
 }
 return result;
}
