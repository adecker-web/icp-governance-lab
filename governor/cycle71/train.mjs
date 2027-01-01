// A paired-sample contextual bandit on the final hidden state of Gen 2.
// No test key enters this optimizer. The reward checks six executable
// outcomes, including a counterexample chosen by the current challenger.
import {rules,states,table} from './rules.mjs';
import {ensure} from '../integrated68/kernel.mjs';
export const width=128;
export function unpack(s){
 ensure(typeof s==='string'&&/^[01]{128}$/.test(s));
 return Array.from(s,c=>c==='1'?1:-1);
}
export function logits(w,x){
 ensure(w.length===rules.length*width&&x.length===width);
 return rules.map(h=>{
  let z=0;
  for(let i=0;i<width;i++)z+=w[h*width+i]*x[i];
  return z;
 });
}
// Quantized exponential with a small exploration floor. Sampling and
// inference share exactly these masses on both the Lab and the client.
export const mass=z=>1+2**Math.max(0,Math.min(10,5+Math.trunc(z/1024)));
export function challenger(expected,chosen,start){
 let worst=-1,focus=start;
 for(let k=0;k<6;k++){
  const s=(start+k)%6;
  const cost=expected[s]===table[chosen][s]?0:expected[s]?1:2;
  if(cost>worst){focus=s;worst=cost}
 }
 return focus;
}
export function reward(expected,h,focus){
 let r=0,exact=true;
 for(const q of states){
  const agrees=expected[q]===table[h][q];
  if(!agrees)exact=false;
  r+=(q===focus?3:1)*(agrees?2:expected[q]?-1:-3);
 }
 return r+(exact?6:0);
}
export function train(data,adaptive){
 const rows=data.samples.map((r,i)=>({train:r.train,x:unpack(data.features[i]),expected:table[r.h]})).filter(r=>r.train);
 ensure(rows.length===96);
 const w=new Array(width*12).fill(0);
 let seed=7101;
 const checkpoints=[],history=[];
 for(let round=0;round<4;round++){
  let updates=0,hits=0,hard=0,earned=0;
  const chosen=[];
  for(let step=0;step<96;step++){
   const i=(step*37+round*17)%96,{x,expected}=rows[i],scores=logits(w,x);
   const top=scores.indexOf(Math.max(...scores)),begin=(i+round)%6;
   const focus=adaptive?challenger(expected,top,begin):begin;
   hard+=+(table[top][focus]!==expected[focus]);
   chosen.push(focus);
   const p=scores.map(mass),total=p.reduce((a,b)=>a+b);
   function draw(){
    seed=(seed*48271)%2147483647;
    let z=seed%total;
    for(const h of rules){if(z<p[h])return h;z-=p[h]}
    throw Error('Invalid sampling distribution');
   }
   // Two independent pairs from the same pre-update distribution.
   // The paired reward difference cancels a shared baseline.
   for(let j=0;j<2;j++){
    const a=draw(),b=draw(),ra=reward(expected,a,focus),rb=reward(expected,b,focus);
    hits+=+(ra===22)+ +(rb===22);earned+=ra+rb;
    const update=ra-rb;
    if(!update)continue;
    updates++;
    for(let k=0;k<width;k++){
     w[a*width+k]+=update*x[k];w[b*width+k]-=update*x[k];
    }
   }
  }
  checkpoints.push(w.slice());history.push({round:round+1,updates,hits,hard,earned,chosen:chosen.join('')});
 }
 return {checkpoints,history};
}
