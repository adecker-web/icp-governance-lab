// Post-score trace. Proposal requests never enter the frozen model.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {notes} from '../evidence101/memory.mjs';
import {source,ns} from '../stall89/data.mjs';
import {requests} from '../intent92/data.mjs';
import {predict,query} from './model.mjs';
import {save} from './io.mjs';
import fixed from './lock.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import report from './report.json' with {type:'json'};
import previous from '../event106/report.json' with {type:'json'};

export function extract(){
 source();
 const index=requests(JSON.parse(readFileSync('build/87/public-filings.json')));
 return report.rows.map(r=>{
  const first=(index.get(notes.get(r.id).version)??[]).find(v=>v[1]===2);
  return [r.id,first?[first[2],first[0]]:null];
 });
}
export function trace(requests){
 const rows=report.rows.map(r=>{
  const f=[...data.fresh,...data.replay].find(v=>v.id===r.id);
  const stop=BigInt(previous.rows.find(v=>v.id===r.id).stop);
  const end=Number((stop-ns(r.t)-1n)/ns(1));
  const filing=requests.find(v=>v[0]===r.id)[1];
  const at=s=>{
   const c=f.checks.findLast(v=>v.asOf<=r.t+s);
   return predict(fixed.model,query(c.x,s,86400))[2];
  };
  const y=r.anchors[0].y;
  const initial=at(0);
  const polls=[];
  for(let s=780;s<=end;s+=1800)polls.push([s,at(s)]);
  const crossed=initial>=5000&&r.cross!==null;
  const before=crossed?at(r.cross-1):null,after=crossed?at(r.cross):null;
  if(crossed)assert.ok(before>=5000&&after<5000);
  const requested=crossed&&filing&&filing[1]<r.t+r.cross?filing[0]:null;
  const poll=initial>=5000?polls.find(v=>v[1]<5000)?.[0]??null:null;
  return {id:r.id,y,initial,end,cross:crossed?r.cross:null,before,after,poll,requested,
   requestLead:r.arrival&&filing?Number((BigInt(r.arrival)-ns(filing[1]))/ns(1)):null};
 });
 const shifts=rows.filter(r=>r.cross!==null);
 return {rows,corrected:shifts.filter(v=>!v.y).map(v=>v.id),introduced:shifts.filter(v=>v.y).map(v=>v.id)};
}
if(import.meta.main){
 const filings=process.argv.includes('--inputs')?extract():JSON.parse(readFileSync('timing107/requests.json'));
 save('requests',filings);const result=trace(filings);save('diagnostic',result);
 console.log(result.corrected,result.introduced);
 for(const r of result.rows.filter(r=>r.cross!==null))console.log(r.id,r.cross,r.before,r.after,r.poll,r.requested,r.requestLead);
}
