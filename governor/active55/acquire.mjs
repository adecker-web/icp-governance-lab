import {blank,choose,predict,update} from './learn.mjs';
import {plan,elicit} from './planner.mjs';
import {random} from '../discovery53/cases.mjs';

export function stream(seed,salt){
 const tail=((parseInt(seed.slice(32),16)^Math.imul(2654435761,salt))>>>0).toString(16).padStart(8,'0');
 return random(seed.slice(0,32)+tail);
}
export function shuffled(n,rng){
 const ids=Array.from({length:n},(_,i)=>i);
 for(let i=n-1;i>0;i--){
  const j=rng(i+1);
  [ids[i],ids[j]]=[ids[j],ids[i]];
 }
 return ids;
}
export function fit(pool,respond,seed,order=null,n=24){
 const slots=stream(seed,55),flip=pool.phrases.map(()=>slots(7));
 const model=blank(),records=[],stages=[structuredClone(model)];
 for(let r=0;r<n;r++){
  const pick=order?{i:order[r],...predict(model,pool.votes[order[r]],pool.K[order[r]])}:choose(model,pool);
  const {i,m,gap,prior}=pick;
  const s=pool.phrases[i],slot=flip[i];
  const {log,result}=elicit(plan(prior).tree,respond(s,slot));
  if(!result)throw Error('No unique answer');
  update(model,pool,i,result,log.length);
  records.push({i,m,gap,prior,slot,log,result});
  if([6,12,24,72].includes(r+1))stages.push(structuredClone(model));
 }
 return {model,records,stages};
}
