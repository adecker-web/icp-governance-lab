// Advisory context only. Preserve every Gen 2 and Phase 63 call, including holds.
import {readFileSync as read} from 'node:fs';
import {review as previous} from '../forecast63/run.mjs';
import {live} from './api.mjs';
import {readPublic} from './ledger.mjs';
import {names,arms,DAY,WEEK,unit,exitScenario,ensure} from './kernel.mjs';
import spec from './model.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};

export function advisory(rows,now){
 const current=rows.filter(r=>{
  const start=spec.dates[r.index][0];
  return r.issued<=now&&now<start+WEEK;
 }).at(-1);
 if(!current)return {status:'No current forecast',active:false};
 const {index,result,issued}=current,start=spec.dates[index][0];
 return {status:now<start?'Upcoming':'In progress',active:false,issued,start,endExclusive:start+WEEK,
  cutoff:start-3*DAY,modelCanister:opening.id,scope:'Network-wide outlook. No individual proposal attribution.',
  targets:names.map((name,k)=>({name,estimates:Object.fromEntries(arms.map((arm,i)=>
   [arm,result.forecast[i][k]/(k<2?unit:1)])),p10p90:result.ranges[k]})),
  hypotheticalBreakEvenBasisPoints:exitScenario(result.forecast[0]).required};
}
export async function review(rows){
 const {data,rows:records}=await readPublic();
 const last=records.at(-1);
 const x=last.index?data.records.find(r=>r.index===last.index&&r.kind==='forecast').period.summary.values:spec.opening;
 const {projected,seen}=await live(opening.wire,last.index,x);
 ensure(JSON.stringify(projected)===JSON.stringify(last.result)&&seen>=last.issued,'latest projection mismatch');
 const result=await previous(rows);
 ensure(result.active===false,'advisory only');
 return {...result,mode:'Phase 64 advisory',outlook:advisory(records,seen)};
}
if(import.meta.main)console.log(JSON.stringify(await review(JSON.parse(read(0,'utf8')))));
