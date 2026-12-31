// Resolve outcomes independently of the worker. Never turn missing evidence
// into an empty success rate or a predictive win.
import {ensure,START,END,actions} from './kernel.mjs';
import {live} from './api.mjs';
import {votes,reasons} from './details.mjs';
import {connect,read,verify} from '../sgm/api.mjs';
import {enforce} from '../sgm/model.mjs';
import {collect} from '../impact65/watch.mjs';
import {live as sources} from '../preflight66/api.mjs';
import {live as runs} from '../rehearse67/api.mjs';
import {health} from '../preflight66/ledger.mjs';
import {digest} from '../economics/format.mjs';
import opening from './opening.json' with {type:'json'};
import from66 from '../preflight66/opening.json' with {type:'json'};
import from67 from '../rehearse67/opening.json' with {type:'json'};
export const calls='https://raw.githubusercontent.com/adecker-web/icp-governance-lab/main/governor/integrated68/calls/';
export const original=()=>connect().then(read);
export const current=()=>live(opening);
export async function streams(){
 const [s,t]=await Promise.all([sources(from66),runs(from67)]);
 const ok=health(s.status,s.seen);
 const ready=(!t.status.issue&&!t.status.pending&&t.status.last>0&&t.seen-t.status.last<=1300);
 return {source:ok,runtime:ready?'Checked':'Incomplete',gaps:s.status.gaps,
  attempts:s.status.scans,last:s.status.last,runtimeLast:t.status.last,runtimeScans:t.status.scans,
  records:s.rows.length,runs:t.rows.length,errors:s.status.errors,runtimeIssue:t.status.issue};
}
export function bind(x,row,at){
 const i=x.input,n=Number;
 const facts={line:i.line,start:n(i.start),target:n(i.target),passed:n(i.passed),failed:n(i.failed),
  before:i.before.map(n),after:i.after.map(n),tests:i.tests.map(n)};
 const output=x.output.map(n);
 ensure(n(x.kind)===2&&row.id===n(x.id)&&n(x.filed)===row.input[0]&&row.old===x.old&&row.next===x.next&&
  x.old!==x.next&&n(x.deadline)===row.deadline&&facts.start===row.input[2]&&facts.target===row.input[3]&&
  row.source?.data.join()===facts.before.concat(facts.after).join()&&n(x.at)>=n(x.filed)&&
  at>=n(x.at)&&at<row.deadline&&enforce(facts,output).call===x.call,'Unmatched original evidence');
 return {id:row.id,filed:n(x.filed),old:x.old,next:x.next,facts};
}
export function matched(r,rec,x,at,decided,detail){
 if(!rec?.certified||!at||!x||!r.source)return false;
 const input=bind(x,r,at);
 const cutoff=Math.min(r.deadline,END,decided||Infinity);
 if(rec.filed!==input.filed||rec.time<Math.max(at,r.certified,r.source.certified)||rec.certified>=cutoff||
    rec.certified<rec.time||!detail||!Number.isSafeInteger(detail.ms)||detail.ms<0)return false;
 return detail.id===r.id&&detail.old===r.old&&detail.next===r.next&&detail.filed===rec.filed&&
    detail.original===actions.indexOf(x.call)&&detail.at===at&&detail.v.join()===rec.v.join()&&
    detail.call===rec.call&&detail.rules===rec.rules&&detail.raw===rec.v[0]&&
    JSON.stringify(detail.facts)===JSON.stringify(input.facts);
}
export function summarize(rows){
 const timely=rows.filter(r=>r.timely),mature=timely.filter(r=>r.incident!=null),failed=timely.filter(r=>r.status==='Execution failed');
 const countIncident=items=>new Set(items.map(r=>r.incident).filter(Boolean)).size;
 const policies={};
 for(const key of ['original','rules','raw','call']){
  const accepted=timely.filter(r=>r[key]===0),misses=mature.filter(r=>r.incident&&r[key]===0);
  policies[key]={vote:votes(timely,key),proceed:accepted.length,hold:timely.filter(r=>r[key]===1).length,
   defer:timely.filter(r=>r[key]===2).length,misses:misses.length,missedIncidents:countIncident(misses),
   failures:failed.filter(r=>r[key]===0).length,delayed:mature.filter(r=>!r.incident&&r[key]!==0).length};
 }
 return {eligible:rows.length,timely:timely.length,unmatched:rows.length-timely.length,mature:mature.length,
  incidents:countIncident(mature),failures:failed.length,differences:timely.filter(r=>r.call!==r.rules).length,policies};
}
async function published(hash){
 const res=await fetch(calls+hash+'.json',{cache:'no-store',redirect:'error'});
 ensure(res.ok,'Evidence download failed');
 const bytes=new Uint8Array(await res.arrayBuffer());
 ensure(bytes.length<100000&&await digest(bytes)===hash,'Unverified review file');
 return JSON.parse(new TextDecoder().decode(bytes));
}
export async function board(load=published){
 const [book,v1,cohort]=await Promise.all([current(),original(),collect()]);
 const {result,evidence}=cohort;
 ensure(Math.abs(book.seen-result.clock)<150&&Math.abs(Number(v1.h.clock)-book.seen)<150,'Different observation times');
 const rows=[];
 for(const r of result.rows){
  if(r.input[0]<Math.max(book.issued,START))continue;
  const rec=book.rows.find(t=>r.id===t.id),x=v1.items.find(t=>Number(t.kind)===2&&Number(t.id)===r.id);
  const decision=Number(evidence.items.find(t=>Number(t.id)===r.id).decided);
  let message=!rec?'No recorded Gen 2 call':!rec.certified?'Awaiting certificate':'Unmatched or late';
  if(rec&&x&&r.source){
   try{
    const at=await verify(x),item=await load(rec.hash);
    if(matched(r,rec,x,at,decision,item)){
     rows.push({id:r.id,status:r.status,timely:true,original:item.original,call:rec.call,raw:rec.v[0],rules:rec.rules,
      revision:r.next.slice(0,10),reason:reasons(rec.v),originalSeconds:at-rec.filed,
      incident:result.ok?r.incident:null,seconds:rec.certified-rec.filed,ms:item.ms,instructions:String(x.instructions),hash:rec.hash});
     continue;
    }
   }catch{message='Verification unavailable'}
  }
  rows.push({id:r.id,status:r.status,timely:false,message});
 }
 const h=v1.h,originalOk=!h.issues.some(Boolean)&&!Number(h.pending)&&!Number(h.gaps)&&
  Number(h.lastScan)>0&&Math.min(book.seen,END)-Number(h.lastScan)<=180;
 const healthy=result.ok&&result.sourceAvailable&&originalOk&&rows.every(r=>r.timely);
 return {seen:book.seen,healthy,originalOk,sourceAvailable:result.sourceAvailable,monitor:book.status,committed:book.rows.length,excluded:result.skipped.length,
  rows,summary:summarize(rows)};
}
