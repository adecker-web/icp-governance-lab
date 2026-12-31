import {DAY,WEEK,ensure,issue} from './kernel.mjs';
import {checkPeriod} from './audit.mjs';
import {verify} from './api.mjs';
import spec from './model.json' with {type:'json'};
import meta from './manifest.json' with {type:'json'};
import context from './context.json' with {type:'json'};
import coverage from './coverage.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
import anchor from '../forecast63/opening.json' with {type:'json'};
import {validate} from '../forecast63/api.mjs';

export const feed='https://raw.githubusercontent.com/adecker-web/icp-governance-lab/main/governor/outlook64/reports/ledger.json';
export const end=spec.dates.at(-1)[0]+WEEK;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const first=spec.dates[0][0];
export async function initial(){
 const {issued,result}=await verify(opening);
 const tip=(await validate(anchor)).rows[0];
 ensure(coverage.last===tip.id&&coverage.latest===tip.filed&&tip.issued>first-3*DAY,'opening tip');
 const x=checkPeriod({...context,coverage},first-10*DAY,true);
 ensure(same(x,spec.opening),'frozen context');
 return {model:meta.model,records:[{kind:'forecast',index:0,issued,result}]};
}
// Check temporal and statistical invariants independently of IC transport.
// Only parseLedger below accepts an external record as evidence.
export function append(rows,record,seen){
 const {index,kind,period}=record;
 ensure(Number.isInteger(index)&&index>=0&&index<spec.dates.length,'week index');
 const start=spec.dates[index][0];
 const row=rows.find(r=>r.index===index);
 if(kind==='forecast'){
  ensure(!row&&index>rows.at(-1).index,'duplicate or reordered week');
  ensure(seen>=start-3*DAY&&seen<start&&record.issued===seen,'outside issuance window');
  ensure(period.coverage.latest<=seen,'future filing');
  const x=checkPeriod(period,start-10*DAY);
  const result=issue(index,x);
  ensure(same(result,record.result),'weekly projection mismatch');
  rows.push({index,issued:seen,result});
 }else{
  ensure(kind==='outcome'&&row&&!row.actual,'missing forecast or duplicate outcome');
  ensure(seen>=start+WEEK,'premature observation');
  ensure(period.coverage.latest<=seen,'future filing');
  const x=checkPeriod(period,start);
  row.actual={seen,y:[...x.slice(0,6),x[5]-x[4]],failed:period.summary.failed,rollback:period.summary.rollback};
 }
}
export async function parseLedger(data,prior){
 const base=await initial();
 ensure(data.model===base.model&&Array.isArray(data.records)&&data.records.length<=26&&
  same(data.records[0],base.records[0]),'opening changed');
 if(prior)ensure(same(prior.records,data.records.slice(0,prior.records.length)),'prior entries changed');
 const rows=[base.records[0]];
 let last=rows[0].issued;
 for(const r of data.records.slice(1)){
  const {seen,moduleTime}=await verify(r.receipt,{first:false,wire:opening.wire});
  ensure(seen>=last,'record order');
  if(r.kind==='forecast')ensure(moduleTime<spec.dates[r.index][0],'late model check');
  append(rows,r,seen);
  last=seen;
 }
 return rows;
}
export function due(rows,now){
 const work=[];
 for(const [index,[start]] of spec.dates.entries()){
  const row=rows.find(r=>r.index===index);
  if(!row&&index&&start-3*DAY<=now&&now<start)work.push({kind:'forecast',index,from:start-10*DAY});
  if(row&&!row.actual&&now>=start+WEEK)work.push({kind:'outcome',index,from:start});
 }
 return work.sort((a,b)=>Number(b.kind==='forecast')-Number(a.kind==='forecast'));
}
export async function readPublic(prior){
 const response=await fetch(feed,{credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',
  signal:AbortSignal.timeout(18000)});
 ensure(response.ok,'weekly reports unavailable');
 const raw=await response.text();
 ensure(raw.length<=5000000,'unexpected report size');
 const data=JSON.parse(raw);
 return {data,rows:await parseLedger(data,prior)};
}
