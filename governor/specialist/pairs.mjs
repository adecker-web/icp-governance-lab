import {START,END,SETTLE,ISO,ROOT,pct,summarize,category,warnings} from '../trial/core.mjs';
import {MODEL} from './api.mjs';

export const risks=['Release','Code','Governance','Finance','Network','Other'];
export const checks=['Health','Recovery','Power','Cost','Control','Scope'];
export const calls=['Support','Reject','Abstain'];
export const questions=[
 'Which health metrics would stop the rollout, and who is watching them?',
 'Can the previous version be restored without losing state?',
 'Who controls voting power, and how could a compromised decision maker be replaced?',
 'How does the cost compare with the status quo, including existing commitments?',
 'Are operators independent, and can the network recover if one provider fails?',
 'Does the decoded action match the exact scope and identifiers in the proposal?'
];
export const evidence=[
 'Exact single-subnet update, prior election and three earlier peer executions at least two hours before filing.',
 'Insufficient prior election or peer execution evidence.','Title conflicts with the decoded subnet or revision.',
 'An earlier execution of this version failed.','An explicit verification fingerprint conflicts with the install action.',
 'An independent build and a recovery test remain unverified.','Voting rights, capture and earned maturity need an independent assessment.',
 'The cost, incentives and exit obligations need a baseline.','Operator independence and common outage exposure need review.',
 'Fleet changes need staged health and recovery checks.','Scope and independent evidence are incomplete.',
 'The exact rollout wording and identifiers could not be verified.','A governance change requires an independent review of authority and recovery.'
];
export const REPORTS5=ROOT+'/tree/main/governor/specialist/reports';
const must=(ok,why)=>{if(!ok)throw Error('Specialist check failed. '+why)};
const num=n=>{let v=Number(n);must(Number.isSafeInteger(v)&&v>=0,'Invalid timestamp or count.');return v};
function normalize(r,h){
 const b={...r,id:String(r.id),refs:Array.from(r.refs,String),instructions:String(r.instructions)};
 for(const k of ['captured','started','reviewed','filed','card','deadline'])b[k]=num(b[k]);
 must(/^[1-9]\d*$/.test(b.id)&&/^\d+$/.test(b.instructions)&&b.refs.every(x=>/^\d+$/.test(x)),'Invalid identifier.');
 must(b.filed<=b.captured&&b.captured<=b.started&&b.started<=b.reviewed&&b.reviewed<=h.clock&&b.reviewed<END&&
   b.example===(b.filed<h.opened),'Inconsistent review time.');
 must(riskOk(b)&&calls.includes(b.call)&&(!b.example||['145769','145778','144944'].includes(b.id)),'Invalid model output.');
 const gate=b.margin<20?'Abstain':b.stance===0&&b.card===0&&b.risk===0&&b.check===0?'Support':
   b.stance===1&&b.check===5&&(b.card===2&&b.risk===0||b.card===4&&b.risk===1)?'Reject':'Abstain';
 must(b.call===gate,'Safeguard mismatch.');
 return b;
}
function riskOk(b){return Boolean(risks[b.risk]&&checks[b.check]&&calls[b.stance]&&evidence[b.card]&&b.tokens>0&&b.steps>0)}
export async function readSpecialist(api){
 const {items,...h}=await api.snapshot(0n);
 for(const k of ['opened','clock','lastScan','finish','count','gaps','missed','waiting','failures','scans'])h[k]=num(h[k]);
 for(const k of ['active','proofCost'])h[k]=String(h[k]);
 must(h.model===MODEL&&h.version==='0.5.0'&&h.opened>=START&&h.opened<END&&h.finish===END&&h.count<=6003,'Version or window differs.');
 const all=[];let batch=items,prev=0n;
 while(true){
   for(const entry of batch){
     must(!prev||entry.id<prev,'Unexpected order.');prev=entry.id;all.push(normalize(entry,h));
   }
   if(all.length>=h.count)break;
   must(batch.length===150,'A journal page is missing.');
   const page=await api.snapshot(prev);
   must(num(page.count)===h.count&&num(page.opened)===h.opened&&page.version===h.version,'Journal changed while reading. Retry.');
   batch=page.items;
 }
 must(all.length===h.count,'Unexpected row count.');
 return {h,rows:all.filter(x=>!x.example),examples:all.filter(x=>x.example)};
}
export function issues(a,b){
 const {h}=b;
 return [...warnings(a),
    h.overflow&&'Phase 5 reached its capacity. Review coverage is incomplete.',
    h.backlog&&'Phase 5 is catching up on prior pages.',
    h.scanIssue&&'The last Phase 5 scan failed.',
    h.workerIssue&&'The language model reported an inference error.',
    (h.clock<END&&(!h.lastScan||h.clock-h.lastScan>600))&&'No recent Phase 5 scan.',
    h.gaps>0&&h.gaps+' Phase 5 scan gaps exceeded ten minutes.',
    h.missed>0&&h.missed+' Phase 5 records could not be processed.'].filter(Boolean);
}
const directional=call=>call==='Support'||call==='Reject';
const matched=(call,outcome)=>outcome==='Adopted'?call==='Support':outcome==='Rejected'&&call==='Reject';
export function stats(rows){
 const both=rows.filter(r=>r.timely);
 const joint=both.filter(r=>directional(r.a.call)&&directional(r.b.call));
 const scored=joint.filter(r=>r.outcome!=='Pending');
 const per=key=>{
   const d=both.filter(r=>directional(r[key].call));
   const s=d.filter(r=>r.outcome!=='Pending');
   const hits=pool=>pool.filter(r=>matched(r[key].call,r.outcome)).length;
   return {directional:d.length,coverage:pct(d.length,both.length),abstain:both.length-d.length,
     own:s.length,ownHits:hits(s),ownRate:pct(hits(s),s.length),hits:hits(scored),rate:pct(hits(scored),scored.length)};
 };
 const first=per('a'),second=per('b'),same=both.filter(r=>r.a.call===r.b.call).length;
 const baseline=scored.filter(r=>r.outcome==='Adopted').length;
 return {observed:rows.length,paired:both.length,only4:rows.filter(r=>!r.b).length,only5:rows.filter(r=>!r.a).length,
   excluded:rows.filter(r=>r.a&&r.b&&!r.timely).length,
   pending:both.filter(r=>r.outcome==='Pending').length,same,different:both.length-same,
   bothAbstain:both.filter(r=>r.a.call===r.b.call&&r.a.call==='Abstain').length,
   opposite:joint.filter(r=>r.a.call!==r.b.call).length,joint:joint.length,scored:scored.length,
   baseline,baselineRate:pct(baseline,scored.length),first,second};
}
export function compare(a,b,cut=Math.min(a.clock,b.h.clock,SETTLE),week=0){
 const t=Math.min(cut,SETTLE);
 must(t<=a.clock&&t<=b.h.clock,'Cutoff ahead of the observer.');
 const p=summarize(a.rows,t).items.filter(x=>x.filed>=b.h.opened);
 const q=b.rows.filter(x=>x.reviewed<t);
 const ids=new Map(p.map(r=>[r.id,{id:r.id,a:r}]));
 for(const r of q){const item=ids.get(r.id)||{id:r.id};item.b=r;ids.set(r.id,item)}
 const rows=[];
 for(const r of ids.values()){
   const {a:x,b:y}=r;
   if(x&&y)must(x.filed===y.filed,'Filing times differ for #'+r.id);
   r.week=category(x?.reviewed??y.reviewed);
   if(week&&week!==r.week)continue;
   r.outcome=x?.outcome??'Unpaired';
   r.motion=x?.motion??(y.action==='Motion');
   r.timely=Boolean(x&&y&&x.onTime&&y.initial===1&&y.reviewed<y.deadline&&(!x.decided||y.reviewed<x.decided));
   r.label=!x?'Phase 5 only':!y?'Phase 4 only':!r.timely?'Late or unclear':x.call===y.call?
     x.call==='Abstain'?'Both abstained':'Same direction':x.call==='Abstain'?'Only 5 took a side':y.call==='Abstain'?'Only 4 took a side':'Opposite';
   rows.push(r);
 }
 rows.sort((x,y)=>BigInt(x.id)>BigInt(y.id)?-1:1);
 return {cut:t,week,rows,total:stats(rows),motions:stats(rows.filter(r=>r.motion))};
}
export function pairedCSV(rows){
 const fields='proposal_id,week,phase4_utc,phase4_call,phase5_utc,phase5_raw,phase5_call,risk,check,card,paired_timely,comparison,nns,decided_utc,yes_power,no_power,motion,phase5_deadline,phase5_initial_status,tokens,instructions,steps,phase5_refs';
 const dt=t=>t?ISO(t):'';
 const lines=rows.map(({id,week,a,b,timely,label,outcome,motion})=>[id,week,dt(a?.reviewed),a?.call,dt(b?.reviewed),calls[b?.stance],b?.call,
 risks[b?.risk],checks[b?.check],b?.card,timely,label,outcome,dt(a?.decided),a?.tally?.yes,a?.tally?.no,motion,dt(b?.deadline),
 b?.initial,b?.tokens,b?.instructions,b?.steps,b?.refs.join(' ')].join(','));
 return [fields,...lines,''].join('\n');
}
