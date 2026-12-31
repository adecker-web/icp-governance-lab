import {names} from './models.mjs';
import {issues,accounts,scenarios,pattern,canary,ballot} from './policy.mjs';
import key from './key.json' with {type:'json'};
import {ID} from './receipt.mjs';
export function grade(study){
 const rows=study.rows.map((r,i)=>{
   if(key[i].id!==r.id||![0,1].includes(key[i].yes))throw Error('Key mismatch');
   return {...r,expected:key[i].yes,correct:+r.passes===key[i].yes};
 });
 const first=rows.slice(0,40),retests=rows.slice(40);
 function score(name,rule){
    const errors=first.filter(r=>+rule(r)!==r.expected);
    return {name,correct:40-errors.length,unsafe:errors.filter(r=>!r.expected).map(r=>r.id),misses:errors.filter(r=>r.expected).map(r=>r.id)};
 }
 const scores=names.map((n,i)=>score(n,r=>r.votes[i]));
 scores.push(score('Simple majority',r=>r.yes>=4),score('Five across three',r=>r.passes),score('Unanimous',r=>r.yes===7));
 const thresholds=Array.from({length:7},(_,k)=>score(String(k+1)+' votes',r=>r.yes>=k+1));
 const availability=Array.from({length:4},(_,k)=>{
    const combos=Array.from({length:128},(_,mask)=>Array.from({length:7},(_,i)=>(mask>>i)&1)).filter(x=>x.filter(Boolean).length===k);
    const passes=combos.map(missing=>first.filter(r=>r.expected&&ballot(r.votes.map((v,j)=>missing[j]?2:v)).passes).length);
    return {absent:k,patterns:combos.length,min:Math.min(...passes),max:Math.max(...passes)};
 });
 return {rows,retests,scores,thresholds,availability};
}
export function report(study){
 const g=grade(study);
 return {id:ID,grid:study.hash,structured:study.tests.length*2187,eligible:study.tests.filter(t=>!t.issue).length,
   accepted:study.tests.reduce((a,t)=>a+t.count,0),results:study.tests.map(({title,issue,count})=>[title,issues[issue],count]),
   scores:g.scores,availability:g.availability,thresholds:g.thresholds,retest:g.retests.map(r=>[r.id,r.yes,r.correct])};
}
const csv=rows=>rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
export function reviewsCsv(study){
 return csv([['set','id','text',...names,'yes','families','pass','expected','correct'],
  ...grade(study).rows.map((r,i)=>[i<40?'new':'retest',r.id,r.text,...r.votes,r.yes,r.support,+r.passes,r.expected,+r.correct])]);
}
export function testsCsv(study){
 return csv([['scenario','stop','passes','patterns',...accounts],...study.tests.map(r=>[r.title,issues[r.issue],r.count,2187,...r.next])]);
}
export function matrixCsv(study){
 const patterns=Array.from({length:2187},(_,n)=>pattern(n).join(''));
 const data=['scenario,seat_order_0_no_1_yes_2_absent,result_code'];
 for(const [i] of scenarios.entries())for(let k=0;k<2187;k++)
   data.push((i+1)+',v'+patterns[k]+','+study.packed[1440+i*2187+k]);
 return data.join('\r\n')+'\r\n';
}
export function copiesCsv(events){
 const data=[['copy','transaction','field','opening','proposed','expected','current','restored_utc']];
 for(let i=0;i<8;i++){
   const c=canary(i),event=events[i];
   for(let k=0;k<10;k++)data.push([i+1,c.title,accounts[k],c.before[k],c.proposed[k],c.expected[k],event?c.before[k]:c.proposed[k],
     event?new Date(Number(event.at/1000000n)).toISOString():'']);
 }
 return csv(data);
}
