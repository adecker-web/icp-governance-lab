import {compare,calls,risks,checks} from '../specialist/pairs.mjs';
import {SETTLE,WEEK,ISO} from '../trial/core.mjs';
import {transition,valid,signal,seed} from './transition.mjs';
import {engineAction} from './action.mjs';

export const OPEN=1798615800;
export const rules=card=>card===0?'Support':[2,4].includes(card)?'Reject':'Abstain';
export const directional=c=>c==='Support'||c==='Reject';
const seen=(t,cut)=>t>0&&t<cut;
const count=(arr,fn)=>arr.filter(fn).length;
export function execution(row,cut){
 if(!row||!seen(row.seen,cut))return 'Pending';
 if(row.outcome===2)return 'Unobserved';
 if(row.motion)return 'Motion';
 const until=row.decided+WEEK;
 if(cut<until)return 'Follow-up';
 const f=seen(row.failedSeen,cut),e=seen(row.executedSeen,cut);
 if(e&&f)return 'Conflict';
 if(!e&&!f)return 'Missing';
 if((e?row.executed:row.failed)>=until)return 'After window';
 return f?'Failed':'Executed';
}
// Compute a warning solely from earlier, observable inputs. A later execution
// can never be used as evidence that it was known before filing.
export function screen(a,b,actions){
 const results=new Map(),journal=new Map(a.rows.map(r=>[r.id,r]));
 const all=b.rows.slice().sort((x,y)=>x.filed-y.filed||Number(x.id)-Number(y.id));
 const changes=all.filter(y=>y.action===engineAction);
 const linked=new Set(all.map(y=>y.id));
 const missing=a.rows.filter(x=>!linked.has(x.id)&&x.filed>=b.h.opened);
 const match=y=>{
   const u=actions.get(y.id);
   return valid(u)&&u.id===y.id&&u.filed===y.filed&&u.prompt===y.prompt?u:null;
 };
 for(const [i,y] of changes.entries()){
   let prior=seed,when=seed.executed,unclear=0;
   for(const item of changes.slice(0,i)){
      const x=journal.get(item.id);
      if(!x||!seen(x.seen,y.filed)){unclear=Math.max(unclear,item.filed);continue}
      if(x.outcome===2)continue;
      const failed=seen(x.failedSeen,y.filed),done=seen(x.executedSeen,y.filed);
      if(failed&&!done)continue;
      if(!done||failed){unclear=Math.max(unclear,item.filed);continue}
      if(x.executed>when){prior=match(item);when=x.executed}
      else if(x.executed===when)prior=null;
   }
   const x=match(y);
   const incomplete=missing.some(m=>m.filed>=when&&m.filed<y.filed);
   if(!x||incomplete||unclear||when>=y.filed)prior=null;
   const result=transition(prior,x);
   results.set(y.id,{test:result,reference:prior?.id||'',version:x?.next||''});
 }
 return results;
}
export function audit(a,b,actions=new Map(),cut=Math.min(a.clock,b.h.clock,SETTLE)){
 if(cut>SETTLE||cut<OPEN)throw Error('Outside Phase 6 cutoffs');
 const items=compare(a,b,cut).rows;
 const first=a.rows.filter(r=>r.reviewed<cut),second=b.rows.filter(r=>r.reviewed<cut);
 const raw=new Map(first.map(r=>[r.id,r]));
 const screens=screen({rows:first},{h:b.h,rows:second},actions);
 const rows=[];
 for(const r of items){
    const {a:x,b:y,id}=r;
    if((x?.filed??y.filed)<OPEN)continue;
    if(y&&x&&r.motion!==(y.action==='Motion'))throw Error('Action mismatch #'+id);
    const timely=Boolean(y&&y.initial===1&&y.reviewed<y.deadline&&(!x?.decided||y.reviewed<x.decided));
    const gov=x?.outcome??'Unlinked';
    const policy=x&&x.onTime?x.call:'Unavailable';
    const control=y?rules(y.card):'Unavailable';
    const status=!y?'No Phase 5':!timely?'Late or unclear':!x?'Unlinked':y.call==='Abstain'?'Abstained':
      gov==='Pending'?'Pending':(y.call==='Support')===(gov==='Adopted')?'Agreed':'Disagreed';
    const z=raw.get(id);
    const event=execution(z,cut);
    const mechanism=screens.get(id);
    const phase5=y?.call??'Unavailable';
    rows.push({id,filed:x?.filed??y.filed,reviewed:y?.reviewed??0,decided:x?.decided??0,decisionSeen:x?.seen??0,
       motion:r.motion,timely,paired:r.timely,status,phase4:policy,phase5,rules:control,nns:gov,event,
       risk:y?risks[y.risk]:'',check:y?checks[y.check]:'',card:y?.card??'',raw:y?calls[y.stance]:'',
       changed:Boolean(y&&control!==phase5),test:mechanism?.test??'',reference:mechanism?.reference??'',version:mechanism?.version??'',
       executed:seen(z?.executedSeen,cut)?z.executed:0,failed:seen(z?.failedSeen,cut)?z.failed:0});
 }
 return {cut,rows,totals:summary(rows)};
}
export function summary(rows){
 const timely=rows.filter(x=>x.timely);
 const closed=timely.filter(x=>['Adopted','Rejected'].includes(x.nns));
 const denied=closed.filter(x=>x.nns==='Rejected');
 const adopted=closed.filter(x=>x.nns==='Adopted'&&!x.motion);
 const disagreements=closed.filter(x=>x.status==='Disagreed');
 const finished=adopted.filter(x=>['Failed','Executed'].includes(x.event));
 const common=finished.filter(x=>x.paired);
 const matrix=(sample,call)=>{
   const subset=state=>sample.filter(x=>x.event===state);
   const by=state=>Object.fromEntries(['Support','Reject','Abstain'].map(c=>[c,count(subset(state),x=>call(x)===c)]));
   return {failed:by('Failed'),executed:by('Executed')};
 };
 const tests=rows.filter(x=>x.test);
 const screened=tests.filter(x=>x.timely&&x.test!=='Unknown');
 const flagged=screened.filter(x=>signal(x.test));
 const motions=timely.filter(x=>x.motion);
 return {observed:rows.length,timely:timely.length,noModel:count(rows,x=>x.status==='No Phase 5'),unlinked:count(rows,x=>x.nns==='Unlinked'),
    late:count(rows,x=>x.status==='Late or unclear'),abstain:count(timely,x=>x.phase5==='Abstain'),
    support:count(timely,x=>x.phase5==='Support'),reject:count(timely,x=>x.phase5==='Reject'),
    pending:count(timely,x=>x.nns==='Pending'),decided:closed.length,unobserved:denied.length,
    disagreements:disagreements.length,agreements:count(closed,x=>x.status==='Agreed'),
    againstAdoption:count(disagreements,x=>x.phase5==='Reject'),againstRejection:count(disagreements,x=>x.phase5==='Support'),
    changed:count(timely,x=>x.changed),rulesDirectional:count(timely,x=>directional(x.rules)),
    motions:motions.length,motionCalls:count(motions,x=>directional(x.phase5)),motionDisagreements:count(motions,x=>x.status==='Disagreed'),
    adoptedActions:adopted.length,follow:count(adopted,x=>x.event==='Follow-up'),
    conflict:count(adopted,x=>x.event==='Conflict'),missing:count(adopted,x=>x.event==='Missing'),outside:count(adopted,x=>x.event==='After window'),
    failed:count(finished,x=>x.event==='Failed'),executed:count(finished,x=>x.event==='Executed'),
    paired:common.length,matrix:{phase5:matrix(common,x=>x.phase5),rules:matrix(common,x=>x.rules),
      phase4:matrix(common,x=>x.phase4),always:matrix(common,()=>'Support')},
    transitions:{observed:tests.length,screened:screened.length,flagged:flagged.length,
      failed:count(flagged,x=>x.event==='Failed'),executed:count(flagged,x=>x.event==='Executed'),
      missedFailures:count(screened,x=>!signal(x.test)&&x.event==='Failed')}};
}
export function csv(rows){
 const keys='id filed reviewed decided decisionSeen motion timely paired status phase4 phase5 rules nns event risk check card raw changed test reference version executed failed'.split(' ');
 const times=new Set(['filed','reviewed','decided','decisionSeen','executed','failed']);
 const cells=rows.map(r=>keys.map(k=>times.has(k)?(r[k]?ISO(r[k]):''):String(r[k])));
 if(cells.some(line=>line.some(c=>!/^[A-Za-z0-9 :.-]*$/.test(c)||/^[.-]/.test(c))))throw Error('Unexpected CSV cell');
 return [keys,...cells].map(line=>line.join(',')).join('\n')+'\n';
}
