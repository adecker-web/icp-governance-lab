// Run from governor/. No network calls unless --publish is supplied. The publisher
// writes only the three public files checked by the independent reporting job.
import {execFileSync as exec} from 'node:child_process';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {parseLedger,due,end} from './ledger.mjs';
import {ledgerCSV,scoreCSV,scores} from './export.mjs';
import {live} from './api.mjs';
import {checkPeriod} from './audit.mjs';
import {stamp,ensure,DAY} from './kernel.mjs';
import spec from './model.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
const path='outlook64/reports/';
export const outputs=(data,rows)=>({
 'ledger.json':JSON.stringify(data)+'\n','forecasts.csv':ledgerCSV(rows),'scores.csv':scoreCSV(rows)
});
export async function update(data,now,fetchPeriod,run=live){
 const base=await parseLedger(data);
 let next=data;
 const pending=[];
 for(const task of due(base,now)){
  const {kind,index,from}=task;
  try{
   const period=await fetchPeriod(from);
   const x=checkPeriod(period,from),isForecast=kind==='forecast';
   // The Lab certifies its original model and opening. Later inputs are public
   // index reads. Git history establishes publication of each later prediction.
   const {receipt,projected,seen}=await run(opening.wire,isForecast?index:0,isForecast?x:spec.opening);
   const record={kind,index,period,receipt};
   if(isForecast)Object.assign(record,{issued:seen,result:projected});
   const candidate={...next,records:[...next.records,record]};
   await parseLedger(candidate,next);
   next=candidate;
  }catch(err){
   pending.push({kind,index,reason:err.message.slice(0,180)});
  }
 }
 return {data:next,pending};
}
function readSource(start){
 exec('python3',['outlook64/sources.py','period',String(start)],{stdio:['ignore',2,2],timeout:180000});
 return JSON.parse(read('build/64/period-'+start+'.json'));
}
const equal=(name,body)=>ensure(read(path+name,'utf8')===body,'stale report '+name);
async function main(mode){
 ensure(['--check','--publish','--gate','--export'].includes(mode),'unknown mode');
 const original=JSON.parse(read(path+'ledger.json')),before=await parseLedger(original);
 if(mode!=='--export')for(const [name,body] of Object.entries(outputs(original,before)))equal(name,body);
 const now=Math.floor(Date.now()/1000);
 if(mode==='--gate'){
  // This runs again immediately before every remote push. Never publish a late
  // forecast. An extra five minutes cover clock skew and transport delay.
  const old=JSON.parse(exec('git',['show','HEAD^:governor/outlook64/reports/ledger.json']));
  await parseLedger(original,old);
  for(const r of original.records.slice(old.records.length))if(r.kind==='forecast')
   ensure(now+300<spec.dates[r.index][0],'publication too late');
  return;
 }
 let data=original;
 if(mode==='--publish'&&now<end+10*DAY){
  const {seen}=await live(opening.wire);
  ensure(Math.abs(now-seen)<180,'clock drift');
  const result=await update(original,seen,readSource);
  for(const p of result.pending)console.warn('Pending source read',p.kind,p.index+1,p.reason);
  data=result.data;
 }
 const rows=await parseLedger(data,original);
 if(mode==='--publish'||mode==='--export')
  for(const [name,body] of Object.entries(outputs(data,rows)))write(path+name,body);
 console.log('Public issues',rows.length,'settled',scores(rows).n,'as of',stamp(now));
 console.log('Due with complete coverage',due(rows,now));
}
if(import.meta.main)await main(process.argv[2]??'--check');
