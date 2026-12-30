import {difference,reference,fingerprint} from '../adaptive/compare.mjs';
import {resolve,deliberation} from './plan.mjs';
import cases from './briefs.json' with {type:'json'};
import pins from '../differential/digests.json' with {type:'json'};
import {pairs} from './replay.mjs';
export {cases};
export const labels=['Fixed pair','Independent drafts','After peer review'];
export const plans=x=>{const p=resolve(x);return [p.fixed,p.draft,p]};
function need(x){if(!x)throw Error('Invalid peer review challenge')}
export function check(d){
 need(d.version===pairs.at(-1).next&&pins[d.version]===d.digest&&d.variants.length===7);
 need(d.variants[0].fixture===fingerprint&&new Set(d.variants.map(v=>v.fixture)).size===7);
 need(d.variants.every(v=>/^[a-f0-9]{64}$/.test(v.fixture)));
 const totals=[0,0,0],falseAlerts=[0,0,0],counts=[0,0,0,0,0,0];
 const details=cases.map(x=>{
   counts[x.target]++;
   const clean=d.variants[0].runs[x.id],loss=d.variants[x.target+1].runs[x.id];
   need(clean.length===6&&loss.length===6);
   const catches=plans(x).map((plan,i)=>{
     const found=['adaptive','control'].map((arm,j)=>{
       const k=i*2+j,ref=reference(plan[arm],plan.shape);
       if(difference(ref,[ref,ref,ref],clean[k]))falseAlerts[i]++;
       const step=difference(ref,clean[k],loss[k]);
       need(step===(plan.code[1+2*j]===x.target?5:0));
       if(step)need(loss[k][0][16+[3,2,1,2,1,3][x.target]]===0);
       return step!==0;
     });
     if(found.some(Boolean))totals[i]++;
     return found;
   });
   return {id:x.id,partial:x.partial,review:deliberation(x),plan:resolve(x),catches,hits:catches.map(v=>v.some(Boolean))};
 });
 need(counts.every(n=>n===4)&&!falseAlerts.some(Boolean));
 return {n:cases.length,totals,falseAlerts,details,revisions:details.filter(x=>x.plan.revised).length,
   gained:details.filter(x=>x.hits[2]&&!x.hits[1]).length,lost:details.filter(x=>!x.hits[2]&&x.hits[1]).length};
}
