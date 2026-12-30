// All comparisons use integer cost numerators. The common denominator for
// hours at 100% of the fleet is 10,000 (share) × 10,000 (risk) × 100 (signal).
export const scale=10_000_000_000;
export const actions=['Advance','Stage','Hold'];
export const views=['Registry + LLM','Rollback predictor','Continuous learning'];
export const weights=[8,24,72],detection=[25,50,75];
export const branches=['Early reversal','Late reversal','Clear','False signal'];
export const valid=a=>Array.isArray(a)&&a.length===3&&a.every(k=>Number.isInteger(k)&&k>0&&k<10000);
export function startShare(a,b){
 const addr=x=>/^[0-9a-f]{40}$/.test(x);
 for(const x of [a,b])if(!x||!addr(x.old)||!addr(x.next)||x.old===x.next||!Number.isInteger(x.bp)||x.bp<0||x.bp>10000)
   throw Error('Invalid deployment pair');
 const active=a.bp===0?a.old:a.bp===10000?a.next:null;
 const start=a.old===b.old&&a.next===b.next?a.bp:active===b.old?0:null;
 if(start===null||start>=b.bp)throw Error('Not a compatible increase');
 return start;
}
const pick=(costs,allowed)=>costs.reduce((best,k,i)=>allowed[i]&&k<=costs[best]?i:best,2);
export function simulate(input,weight=24,detect=75){
 const {start,target,risks,guard}=input;
 if(![start,target].every(Number.isInteger)||start<0||start>=target||target>10000||!valid(risks)||
    typeof guard!=='boolean'||!weights.includes(weight)||!detection.includes(detect))throw Error('Invalid rollout scenario');
 const size=target-start,half=Math.floor(size/2),initial=[size,half,0],allowed=[!guard,half>0,true];
 // The two adverse paths count incremental share-hours exposed. The other
 // two count incremental share-hours delayed. Hold lasts all seven days.
 const paths=initial.map((z,k)=>k===2?[0,0,size*168,size*168]:
   [z*24,z*24+size*48,(size-z)*24,(size-z)*48]);
 const mass=risks.map(p=>[p*detect,p*(100-detect),(10000-p)*98,(10000-p)*2]);
 const exposure=[],delay=[],costs=[],votes=[],worst=[0,0,0];
 for(const probs of mass){
   const loss=paths.map(([early,late,clear,extra])=>{
     const a=early*probs[0]+late*probs[1],b=clear*probs[2]+extra*probs[3];
     exposure.push(a);delay.push(b);return a*weight+b;
   });
   const best=pick(loss,allowed);
   votes.push(best);costs.push(...loss);
   loss.forEach((value,k)=>{if(allowed[k])worst[k]=Math.max(worst[k],value-loss[best])});
 }
 const chance=Math.max(guard?400:1,Math.floor((risks[0]+risks[1]+risks[2]+1)/3));
 return {chance,choice:pick(worst,allowed),initial:initial.map(z=>start+z),allowed,paths:paths.flat(),
    mass:mass.flat(),exposure,delay,costs,votes,worst};
}
export function decide(input){
 const trials=weights.flatMap(w=>detection.map(d=>simulate(input,w,d).choice));
 return {...simulate(input),trials};
}
export function toInput(start,prob,target){
 return {start,target,risks:[prob[3],prob[4],prob[10]],guard:prob[9]>prob[5]};
}
export const same=(a,b)=>a?.length===b?.length&&a.every((v,i)=>Number(v)===Number(b[i]));
export function agrees(a,b){
 return Number(a.chance)===b.chance&&Number(a.choice)===b.choice&&
   ['initial','allowed','paths','mass','exposure','delay','costs','votes','worst','trials'].every(k=>same(a[k],b[k]));
}
