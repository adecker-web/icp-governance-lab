import {connect,read,digest,verify,FIT,MODEL,sources} from './api.mjs';
import * as base from '../sgm/api.mjs';
import {enforce} from '../sgm/model.mjs';
import {original,pair} from './benchmark.mjs';
export const stop=1800475200;
const eq=(a,b)=>a.length===b.length&&a.every((x,i)=>String(x)===String(b[i]));
const requireValid=(ok,label)=>{if(!ok)throw Error('Phase 22 verification failed · '+label)};
const facts=x=>({line:x.line,start:Number(x.start),target:Number(x.target),passed:Number(x.passed),failed:Number(x.failed),
 before:x.before.map(Number),after:x.after.map(Number),tests:x.tests.map(Number)});
const sameFacts=(a,b)=>JSON.stringify(facts(a))===JSON.stringify(facts(b));
export async function collect(){
 const lab=await read(await connect());
 const active=await base.read(await base.connect());
 return {lab,active};
}
export async function evaluate({lab:{h,items},active}){
 const opened=Number(h.opened),clock=Number(h.clock);
 requireValid(h.model===MODEL&&h.fit===FIT&&eq(h.sources,sources)&&Number(h.finish)===stop&&Number(h.settle)===stop+3600&&
   opened>0&&opened<stop&&clock>=opened&&Number(h.count)===items.length&&items.length>0&&items.length<=260,'candidate header');
 requireValid(active.h.fit===base.FIT&&active.h.model===base.MODEL&&eq(active.h.sources,base.sources)&&
   Number(active.h.count)===active.items.length&&active.items.length<=1028,'baseline header');
 const baseline=new Map();
 let parent=[],last=0;
 for(const [i,x] of active.items.entries()){
   const cert=await base.verify(x);
   requireValid(cert>=Number(x.at)&&cert>0&&i===Number(x.seq)&&eq(x.parent,parent)&&Number(x.linked)>=last,'baseline chain');
   if(x.kind===2n){
     const id=String(x.id);
     requireValid(!baseline.has(id)&&enforce(facts(x.input),x.output.map(Number)).call===x.call,'baseline verdict');
     if(Number(x.filed)>=opened&&Number(x.filed)<stop)baseline.set(id,{x,cert});
   }
   parent=await base.digest(x);last=cert;
 }
 const startup=[],rows=[],seen=new Set(),journal=[];
 parent=[];last=0;
 for(const [i,x] of items.entries()){
   const cert=await verify(x),id=String(x.id),at=Number(x.at);
   requireValid(Number(x.seq)===i&&Number(x.opened)===opened&&Number(x.linked)>=last&&Number(x.linked)<=at&&
     eq(x.parent,parent)&&at>=opened&&cert>=at&&cert<=stop+3600&&cert<=clock+60,'lab chain');
   if(!i)requireValid(x.kind===0n&&x.id===0n&&!x.output.length&&!x.call&&!Number(x.linked),'opening');
   else{
     const input=facts(x.input),output=x.output.map(Number),result=enforce(input,output);
     requireValid(Number(x.seen)>=opened&&Number(x.seen)<=at&&x.steps>0n&&x.steps<=224n&&x.instructions>0n&&x.call===result.call,'verdict');
     if(i<=3){
       const sample=original[Number(x.id)-1];
       requireValid(x.kind===1n&&Number(x.id)===[1,2,4][i-1]&&sameFacts(sample.input,input)&&eq(sample.b.output,output)&&
         sample.b.call===result.call&&!Number(x.filed),'startup');
       startup.push({id,cert,input,output,call:x.call});
     }else{
       const entry=baseline.get(id);
       requireValid(x.kind===2n&&entry&&at<stop&&!seen.has(id),'unmatched case');
       const y=entry.x;
       requireValid(entry.cert<=Number(x.seen)&&x.readAt===y.at&&sameFacts(y.input,input)&&
         ['old','next','filed','deadline','election','registry'].every(k=>x[k]===y[k])&&
         eq(x.sourceA,y.sourceA)&&eq(x.sourceB,y.sourceB),'changed evidence');
       seen.add(id);
       rows.push(pair(id,input,y.output.map(Number),output,{cert,baseCert:entry.cert,deadline:Number(x.deadline)}));
     }
   }
   parent=await digest(x);last=cert;journal.push({id,cert,at,call:x.call});
 }
 const issues=h.issues.filter(Boolean);
 if(h.failedJobs||h.skipped||h.gaps)issues.push('Check missed polls, skipped inputs or failed inference.');
 if(clock<stop&&startup.length===3&&clock-Number(h.lastScan||h.opened)>900)issues.push('Source read delayed.');
 return {opened,clock,lastScan:Number(h.lastScan),scans:Number(h.scans),pending:Number(h.pending),finished:clock>=stop,
   startup,rows,waiting:baseline.size-rows.length,issues,journal};
}
