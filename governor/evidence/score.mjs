import {verify,read,connect,FIT,MODEL} from './api.mjs';
import {collect as collect9,evaluate as score9} from '../predict/score.mjs';
import {timing,visible} from '../hybrid/core.mjs';
import {transition} from '../rapid/core.mjs';
import {START,END,DAY} from '../trial/core.mjs';
import {risk,summarize} from './metrics.mjs';
import fit from './fit.json' with {type:'json'};
import {history} from './history.mjs';
const n=Number;
export const engineName='Update Standard Engine Replica Version',boundary='Deploy GuestOS To Some API Boundary Nodes';
export const inScope=x=>x.engine||x.action===boundary;
const pair=p=>({...p,bp:n(p.bp)});
const demo=new Map(history.map(x=>[x.id,x]));
export function inspect(x){
 const bad=what=>{throw Error('Invalid '+what+' on #'+x.id)};
 if(!/^[1-9]\d*$/.test(String(x.id))||x.action!==(x.engine?engineName:boundary)||x.refs.some(y=>n(y)>=n(x.id)))bad('proposal');
 if(x.nodes.some(y=>y.includes(','))||x.members.some(y=>y.includes(',')))bad('node encoding');
 if(!n(x.stateRisk)){
  if(!['Unknown','Closed','Concurrent'].includes(x.signal)||n(x.reverse)||n(x.combined)||n(x.combinedReverse)||n(x.score.at)||x.call!=='Abstain')bad('abstention');
  return;
 }
 if(!x.example&&(x.initial!==1||n(x.prior.read)<n(x.seen)||n(x.prior.read)>n(x.issued)||
     n(x.issued)-n(x.prior.read)>30||n(x.issued)>=n(x.deadline)||n(x.issued)>=END))bad('registry time');
 const a=pair(x.prior.pair),b=pair(x.requested),same=a.old===b.old&&a.next===b.next;
 const matrix=x.example?fit.development:fit.live;
 let red=false,rev=0;
 if(x.engine){
   if(transition(a,b)!==x.signal||x.signal==='Unknown'||(!x.example&&!n(x.prior.version)))bad('transition');
   red=x.signal!=='Compatible';
   if(!red&&b.bp>(same?a.bp:0)&&(!same||n(x.prior.changed)>0&&n(x.prior.changed)<n(x.filed)))
     rev=matrix.reversal[Number(!same||b.bp>a.bp+2000)].bp;
   const code=v=>v===a.old?'A':v===a.next?'B':v===b.old?'C':'D';
   if(x.context!=='Standard engine. Current A to B at '+a.bp+' bp. Request '+code(b.old)+' to '+code(b.next)+' at '+b.bp+' bp.')bad('engine context');
 }else{
   const k=x.nodes.length,missing=x.nodes.filter(y=>!x.members.includes(y)).length;
   if(!k||k>64||new Set(x.nodes).size!==k||n(x.absent)!==missing||new Set(x.members).size!==x.members.length||
      (!x.example&&!x.members.length)||x.signal!==(missing?'Removed target':'Listed'))bad('roster');
   if(x.context!=='API boundary deployment. Requested nodes '+k+'. Listed '+(k-missing)+'. Absent '+missing+'.')bad('node context');
   red=missing>0;
 }
 if(n(x.stateRisk)!==matrix.failure[Number(red)].bp||n(x.reverse)!==rev)bad('probability');
 const s=x.score;
 if(n(s.at)){
   if(n(s.at)<n(x.issued)||s.stance>2||s.risk>5||s.check>5||s.tokens<1||!s.steps||
      n(x.combined)!==risk(n(x.stateRisk),s)||n(x.combinedReverse)!==risk(rev,s))bad('model adjustment');
   const late=!x.example&&(n(s.at)>=n(x.deadline)||(n(x.decided)>0&&n(s.at)>=n(x.decided)));
   const approve=!x.engine||rev>0&&same&&b.bp<=a.bp+2000&&b.bp<10000&&n(x.filed)>=n(x.prior.changed)+7200;
   const expected=red?'Reject':n(x.combined)===n(x.stateRisk)&&n(x.combined)<500&&n(x.combinedReverse)<400&&approve?'Support':'Abstain';
   if(x.call!==expected&&!(late&&x.call==='Abstain'))bad('review');
 }else if(n(x.combined)||n(x.combinedReverse)||x.call!=='Abstain')bad('premature decision');
}
export async function collect(){
 const [ev,p9]=await Promise.all([connect().then(read),collect9()]);
 // Only include matching cohorts in the comparison. Retain the Phase 9 follow-up signals.
 return {ev,p9:{h:p9.h,items:p9.items.filter(x=>!x.example&&inScope(x)&&n(x.filed)>=n(ev.h.opened))}};
}
export const cutoff=d=>Math.min(n(d.ev.h.clock),n(d.p9.h.clock))+1;
export async function evaluate(data,cut=cutoff(data)){
 const b=await score9(data.p9,cut);
 return match(data.ev,b,cut,verify);
}
export async function match(ev,b,cut,validator){
 const {items,h}=ev;
 if(h.fit!==FIT||h.model!==MODEL||n(h.opened)<START||n(h.opened)>=END||n(h.finish)!==END||
    n(h.close)!==END+14*DAY||!Number.isSafeInteger(cut)||cut>n(h.clock)+1)throw Error('Wrong trial, clock or forecast fit');
 const issues=[...b.issues,...h.issues].filter(Boolean);
 if(n(h.missed)||n(h.failedJobs)||n(h.gaps)||h.backlog)issues.push('See coverage counters for gaps or incomplete work.');
 if(n(h.clock)<END&&(n(h.clock)-n(h.lastScan)>50||n(h.clock)-n(h.lastRoster)>660))issues.push('A registry or proposal scan is delayed.');
 const other=new Map(b.rows.map(x=>[x.id,x]));
 const rows=[],examples=[],seen=new Set();
 for(const x of items){
   if(!visible(x.issued,cut))continue;
   const id=String(x.id);
   if(seen.has(id)||x.example!==(n(x.filed)<n(h.opened))||n(x.filed)>=END)throw Error('Wrong cohort');
   seen.add(id);inspect(x);
   const proof=async later=>{
     const t=await validator(x,later);
     return visible(t,cut)?t:0;
   };
   const [early,slow]=await Promise.all([proof(false),proof(true)]);
   const s=x.score;
   const base={id,title:x.title,engine:x.engine,context:x.context,signal:x.signal,refs:x.refs.map(String),
     early,slow,stateCost:n(x.cost),modelCost:slow?n(s.instructions):0,issued:n(x.issued),
     elapsed:slow?slow-n(x.seen):null,model:slow?{risk:s.risk,check:s.check,stance:s.stance,margin:s.margin,tokens:s.tokens}:null};
   if(x.example){
     const r=demo.get(id);
     if(!r||r.context!==x.context||r.failure.y!==Number(!!n(x.failed))||r.failure.prob[2]!==n(x.stateRisk)||
        (slow&&(r.failure.prob[3]!==n(x.combined)||r.model.stance!==s.stance||r.model.risk!==s.risk||r.model.check!==s.check)))throw Error('Replay mismatch #'+id);
     examples.push({...r,...base,call:slow?x.call:'Pending'});
     continue;
   }
   const y=other.get(id);
   const decided=visible(x.decided,cut)?n(x.decided):0,failed=visible(x.failed,cut)?n(x.failed):0,executed=visible(x.executed,cut)?n(x.executed):0;
   const tied=!!y&&y.engine===x.engine&&y.filed===n(x.filed)&&(!x.engine||y.pair===x.requested.old+'/'+x.requested.next);
   const linked=tied&&y.decided===decided&&y.failed===failed&&y.executed===executed&&
     (!decided||((x.status===2)===(y.outcome==='Rejected')));
   const decision=[n(y?.decided)||0,decided].filter(Boolean);
   const last=decision.length?Math.min(...decision):0;
   const item={...x,decided:last};
   const c=timing(item,false,early,cut),d=timing(item,true,slow,cut);
   const before=t=>t==='Verified'||t==='Awaiting decision';
   const valid=linked&&before(y.timing)&&before(c)&&before(d)&&!!n(x.stateRisk)&&!!y.chance;
   const matched=valid&&!!decided;
   const complete=matched&&y.failureReady&&!!(executed||failed)&&!(failed&&executed)&&x.status!==2;
   const status=!n(x.stateRisk)?'Unavailable evidence':!y?'Missing Phase 9':!linked?'Reconciling':!before(y.timing)?'Phase 9 · '+y.timing:
    !before(c)?'Registry · '+c:!before(d)?'LLM · '+d:!last?'Awaiting decision':x.status===2?'Rejected':!complete?'Following outcome':'Scored';
   const failure={ready:complete,prob:[fit.live.pooled,tied?y.chance:0,early?n(x.stateRisk):0,slow?n(x.combined):0],y:complete?Number(!!failed):null};
   const w=y?.watch[0];
   const reversal=n(x.reverse)||y?.roll?{ready:!!(matched&&executed&&n(x.reverse)&&y.roll&&['Reversed','No observed reversal'].includes(w?.state)),
     y:w?.state==='Reversed'?1:w?.state==='No observed reversal'?0:null,incident:w?.ref||null,
     prob:[fit.live.pooledRoll,tied?y.roll:0,early?n(x.reverse):0,slow?n(x.combinedReverse):0]}:null;
   rows.push({...base,example:false,matched,status,call:before(c)&&before(d)?x.call:'Abstain',decision:last,phase9:y?.early||0,
     outcome:linked?y.outcome:'Pending',failure,reversal,watch:w?.state||'',times:[c,y?.timing||'Missing',d]});
 }
 const missing=b.rows.filter(r=>!seen.has(r.id)).map(r=>r.id);
 const matched=rows.filter(r=>r.matched);
 const calls=matched.filter(r=>r.call!=='Abstain');
 const agree=calls.filter(r=>(r.call==='Reject')===(r.outcome==='Rejected')).length;
 return {cut,rows,examples,issues,missing,matched:matched.length,agree,calls:calls.length,summary:summarize(rows)};
}
