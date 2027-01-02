// Exploratory remediation after observing the locked study. Keep its errors.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {exact,render,advise} from './contract.mjs';
import {seats} from './game.mjs';
import {save} from './io.mjs';
import {live} from './api.mjs';
import fixed from './lock.json' with {type:'json'};
import cases from '../paths80/cases.json' with {type:'json'};
import saved from './opening.json' with {type:'json'};
const partial=cases.filter(r=>r.k===1).map(r=>({...r,packet:r.packet.slice(0,4)}));
assert.equal(partial.length,16);
const inputs=partial.flatMap(row=>{
 const [,old,next,bp]=row.packet[2],correct=exact(row),x=seats.with(10,bp);
 assert.ok(correct&&row.title.includes(row.dict[next-1].slice(0,7)));
 return [correct,render(row.id,row.dict[next-1],bp+1),render(row.id,row.dict[old-1],bp)].map((line,i)=>({row,line,x,i}));
});
const lines=inputs.map(r=>r.line);
if(process.argv.includes('--encode')){
 const hidden=JSON.parse(execFileSync('python3',['counsel111/features.py',...lines],{encoding:'utf8'}));
 save('contrast-input',{lines,hidden});
}else{
 const data=(await import('./contrast-input.json',{with:{type:'json'}})).default;
 assert.deepEqual(data.lines,lines);
 const lab=process.argv.includes('--live')?await live(saved.id):null;
 const rows=[];
 for(const [k,{row,line,x,i}] of inputs.entries()){
  const h=data.hidden[k],a=advise(fixed.head,row,x,h,line);
  assert.equal(a.matched,i===0);
  assert.equal(advise(fixed.head,row,x,h,line+' ').matched,false);
  assert.equal(advise(fixed.head,row,x.with(5,1),h,line).disposition,'mandatory hold');
  assert.equal(advise(fixed.head,row,x.with(10,x[10]+1),h,line).disposition,'mandatory hold');
  if(lab)assert.deepEqual(await lab.review(h,[[x,...row.packet]]),[a.raw]);
  rows.push({id:row.id,variant:i,rawPass:a.raw[1]===0,eligible:a.disposition==='eligible for further study'});
 }
 const count=f=>rows.filter(f).length;
 const result={exploratory:true,field:'partial rollout',rows,correct:count(r=>!r.variant),
  altered:count(r=>r.variant),slipped:count(r=>r.variant&&r.rawPass),after:count(r=>r.variant&&r.eligible),
  cleanEligible:count(r=>!r.variant&&r.eligible)};
 assert.equal(result.after,0);save('contrast',result);
 console.log({...result,rows:rows.length});
}
