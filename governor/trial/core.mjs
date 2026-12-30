// The dashboard and the batch publisher deliberately share this scorer.
// Windows and observations are half-open [start, end), in UTC seconds.
export const START=1798612800, DAY=86400, WEEK=7*DAY, END=START+90*DAY, SETTLE=END+WEEK;
export const ID='r2wfj-uqaaa-aaack-qaaia-cai', POLICY='0.2.2';
export const ROOT='https://github.com/adecker-web/icp-governance-lab';
export const SITE='https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/';
export const REPORTS=ROOT+'/tree/main/governor/trial/reports';
export const ISO=n=>new Date(n*1000).toISOString().replace('.000Z','Z');
export const date=n=>ISO(n).slice(0,10);
export const stamp=n=>ISO(n).slice(0,16).replace('T',' ')+' UTC';
export const pct=(n,d)=>d?((n/d)*100).toFixed(1)+'%':'—';
export const pad=n=>String(n).padStart(2,'0');
export const periods=Array.from({length:13},(_,i)=>({number:i+1,start:START+i*WEEK,
  end:Math.min(END,START+(i+1)*WEEK),name:'week-'+pad(i+1)}));
export const closes=[...periods.map(w=>w.end),SETTLE];
export const due=clock=>closes.filter(t=>t<=clock).length;
export const category=sec=>Math.floor((sec-START)/WEEK)+1;
const must=(v,msg)=>{if(!v)throw Error('Trial validation failed. '+msg)};
function time(n){
  const v=Number(n);must(Number.isSafeInteger(v)&&v>=0,'Invalid timestamp or counter.');return v;
}
function power(n){
  const d=String(n);must(/^\d{1,20}$/.test(d),'Invalid voting power.');return d;
}
function normalize(raw){
  const row={id:power(raw.id),policy:raw.policy,motion:raw.motion,call:raw.call};
  for(const k of ['filed','reviewed','firstDeadline','firstStatus','outcome','decided','seen',
    'tallySeen','executed','executedSeen','failed','failedSeen'])row[k]=time(raw[k]);
  const {reviewed,filed,seen,decided,outcome,tallySeen}=row;
  must(row.id!=='0'&&filed>=START&&reviewed>=filed&&reviewed<END,'Invalid review range.');
  must(row.policy===POLICY&&typeof row.motion==='boolean','Unexpected policy or motion flag.');
  must(['Support','Reject','Abstain'].includes(row.call),'Unknown recommendation.');
  must(outcome===0?(!seen&&!decided):([2,3].includes(outcome)&&seen>=reviewed&&seen<SETTLE&&
    decided>=filed&&decided<=seen),'Inconsistent decision fields.');
  const t=raw.tally[0];
  must(Boolean(t)===Boolean(tallySeen),'Inconsistent tally time.');
  if(t){
    row.tally={yes:power(t.yes),no:power(t.no),total:power(t.total),at:time(t.timestamp_seconds)};
    must(seen&&tallySeen>=seen&&tallySeen<SETTLE&&row.tally.at<=tallySeen&&
      BigInt(t.yes)+BigInt(t.no)<=BigInt(t.total),'Inconsistent tally.');
  }
  for(const k of ['executed','failed']){
    const at=row[k],observed=row[k+'Seen'];
    must((!observed&&!at)||(outcome===3&&observed>=seen&&observed<SETTLE&&at>=decided&&at<=observed),'Invalid execution time.');
  }
  return row;
}
// Collect all pages, requiring a consistent journal revision across pagination.
// Retry when a scheduled scan lands between two pages.
async function collect(api){
  const first=await api.trialPage(0n);
  const {info}=first, n=time(first.size), clock=time(first.clock);
  must(time(first.start)===START&&time(first.finish)===END&&time(first.settle)===SETTLE,'Window mismatch.');
  must(n<=6000,'Journal exceeds capacity.');
  const rows=[];let page=first,prev=0n;
  while(true){
    must(page.size===first.size&&page.info.polls===info.polls&&
      page.info.lastAttempt===info.lastAttempt,'A scan changed during the read. Retry.');
    for(const item of page.items){
      must(!prev||item.id<prev,'Duplicate or out-of-order ID.');
      const row=normalize(item);
      must(row.reviewed<=clock,'Future record.');
      rows.push(row);prev=item.id;
    }
    if(rows.length>=n)break;
    must(page.items.length===250,'Journal page truncated.');
    page=await api.trialPage(prev);
  }
  must(rows.length===n,'Journal size mismatch.');
  const health={lastSuccess:time(info.lastSuccess),scans:time(first.scans),gaps:time(first.gaps),
    longestGap:time(first.longestGap),overflow:first.overflow,skipped:time(info.skipped),backlog:info.backlog,
    issue:Boolean(info.lastError),schema:info.schema};
  return {clock,health,rows:rows.reverse()};
}
export async function journal(api){
  try{return await collect(api)}catch(err){
    if(!String(err).includes('changed during'))throw err;
    return await collect(api);
  }
}
export function warnings({clock,health:h}){
  return [h.overflow&&'The trial journal reached its limit. Coverage is incomplete.',
    h.backlog&&'The observer has a backlog.',h.issue&&'The most recent scan failed.',
    (!h.lastSuccess||clock-h.lastSuccess>600)&&'The observer has no recent successful scan.',
    h.gaps>0&&h.gaps+' scan gap(s) exceeded ten minutes. Some proposals may be missing.',
    h.skipped>0&&'The observer has reported missing records.'].filter(Boolean);
}
export function publishable(data,now=Math.floor(Date.now()/1000)){
  const {clock,health:h}=data;
  must(Math.abs(clock-now)<=600,'Clock or response is stale.');
  must(h.lastSuccess&&clock-h.lastSuccess<=600&&!h.backlog&&!h.issue,'A fresh, complete scan is required.');
  must(!h.overflow,'Trial journal overflow. Manual investigation required.');
  const count=due(clock);
  if(count)must(h.lastSuccess>=closes[count-1],'Waiting for the first scan after cutoff.');
  return count;
}
export function assess(r,cutoff){
  const known=Boolean(r.seen&&r.seen<cutoff);
  const onTime=r.firstStatus===1 && r.reviewed<r.firstDeadline && (!known||r.reviewed<r.decided);
  const outcome=known?(r.outcome===2?'Rejected':'Adopted'):'Pending';
  const result=!onTime?'Late or unverifiable':r.call==='Abstain'?'Abstained':!known?'Pending':
    (r.call==='Support')===(outcome==='Adopted')?'Agreed':'Disagreed';
  return {id:r.id,week:category(r.reviewed),filed:r.filed,reviewed:r.reviewed,firstDeadline:r.firstDeadline,
    firstStatus:r.firstStatus,motion:r.motion,policy:r.policy,call:r.call,onTime,outcome,result,
    seen:known?r.seen:0,decided:known?r.decided:0,
    tally:known&&r.tallySeen&&r.tallySeen<cutoff?r.tally:null,
    execution:!known||r.outcome!==3?'—':r.failedSeen&&r.failedSeen<cutoff?'Failed':
      r.executedSeen&&r.executedSeen<cutoff?'Executed':'Unconfirmed'};
}
export function totals(items){
  const n=fn=>items.filter(fn).length;
  const timely=n(x=>x.onTime),open=n(x=>x.onTime&&x.outcome==='Pending');
  const support=n(x=>x.onTime&&x.call==='Support'),reject=n(x=>x.onTime&&x.call==='Reject');
  const agreed=n(x=>x.result==='Agreed'),disagreed=n(x=>x.result==='Disagreed');
  const scored=agreed+disagreed;
  const baseline=n(x=>['Agreed','Disagreed'].includes(x.result)&&x.outcome==='Adopted');
  return {observed:items.length,timely,excluded:items.length-timely,open,support,reject,
    abstain:timely-support-reject,directional:support+reject,agreed,disagreed,scored,baseline,
    adopted:n(x=>x.onTime&&x.outcome==='Adopted'),rejected:n(x=>x.onTime&&x.outcome==='Rejected'),
    failed:n(x=>x.onTime&&x.execution==='Failed'),unavailable:n(x=>x.onTime&&x.outcome!=='Pending'&&!x.tally),
    agreement:pct(agreed,scored),coverage:pct(support+reject,timely),alwaysSupport:pct(baseline,scored)};
}
export function summarize(rows,cutoff){
  const items=rows.filter(r=>r.reviewed<Math.min(END,cutoff)).map(r=>assess(r,cutoff));
  const stats=items=>({overall:totals(items),motions:totals(items.filter(x=>x.motion))});
  return {cutoff,items,...stats(items),weeks:periods.map(w=>{
    const selected=items.filter(r=>r.week===w.number);
    return {...w,...stats(selected),state:cutoff>=w.end?'Closed':cutoff>=w.start?'In progress':'Upcoming'};
  })};
}
export function csv(items){
  const header='proposal_id,week,filed_utc,reviewed_utc,initial_deadline_utc,initial_status,policy,motion,recommendation,timely,nns_decision,decided_utc,observed_utc,yes_power,no_power,total_power,tally_utc,execution,comparison';
  const d=t=>t?ISO(t):'';
  const body=items.map(r=>[r.id,r.week,d(r.filed),d(r.reviewed),d(r.firstDeadline),r.firstStatus,r.policy,
    r.motion,r.call,r.onTime,r.outcome,d(r.decided),d(r.seen),r.tally?.yes||'',r.tally?.no||'',
    r.tally?.total||'',d(r.tally?.at),r.execution,r.result].join(','));
  return [header,...body].join('\n')+'\n';
}
