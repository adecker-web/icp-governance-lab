import {generate as earlier} from '../adaptive/plan.mjs';
import {reference,difference,fingerprint} from '../adaptive/compare.mjs';
import {replay,pairs} from './replay.mjs';
import assignments from './holdout.json' with {type:'json'};
import baseline from './baseline.json' with {type:'json'};
import pins from '../differential/digests.json' with {type:'json'};
import old from '../adaptive/challenge.json' with {type:'json'};
export const labels=['Phase 14 AI','Phase 14 fixed','Phase 15 AI','Phase 15 fixed'];
export const cases=assignments;
export const plans=id=>[earlier(...baseline[id]),replay(id)];
const need=ok=>{if(!ok)throw Error('Invalid state transition control')};
const arms=['adaptive','control'],target=[[0,2],[0,5],[2,0],[2,5],[5,0],[5,2]];
function pair(ops){
 const writes=ops.slice(0,ops.indexOf(6)).filter(v=>[0,2,5].includes(v));
 return target.findIndex(([a,b])=>a===writes.at(-2)&&b===writes.at(-1));
}
export function check(d){
 need(d.version===old.version&&d.digest===pins[d.version]&&d.variants.length===10);
 need(d.variants[3].fixture===fingerprint&&new Set(d.variants.map(v=>v.fixture)).size===10);
 need(d.variants.every(v=>/^[0-9a-f]{64}$/.test(v.fixture)));
 const known=[0,1,2,3].map(k=>{
   const counts=[0,0];
   for(const {id} of pairs){
     const plan=replay(id);
     for(const [j,arm] of arms.entries()){
       const ops=plan[arm],ref=reference(ops,plan.shape);
       const before=d.variants[3].runs[id][j],after=d.variants[k].runs[id][j];
       const step=difference(ref,before,after);
       need(step===(k===3?0:5));
       if(step){need(after[0][16+[1,3,2][k]]===0);counts[j]++}
     }
   }
   return counts;
 });
 const hits=[0,0,0,0],falseAlerts=[0,0,0,0],details=[];
 const frequencies=Array(6).fill(0);
 for(const x of cases){
   const id=x.id;
   // Holdout IDs and historical elections do not overlap.
   const runs=d.variants[4+x.target].runs[id],clean=d.variants[3].runs[id];
   need(x.target>=0&&x.target<6&&runs.length===4&&clean.length===4);
   frequencies[x.target]++;
   const observed=[],steps=[];
   for(const [i,plan] of plans(id).entries())for(const [j,arm] of arms.entries()){
     const index=i*2+j,ops=plan[arm],ref=reference(ops,plan.shape);
     const ok=difference(ref,[ref,ref,ref],clean[index]);
     if(ok)falseAlerts[index]++;
     const step=difference(ref,clean[index],runs[index]),dep=pair(ops);
     need(step===(dep===x.target?ops.indexOf(6)+1:0));
     if(step){
       const field={0:1,2:3,5:2}[target[x.target][1]];
       need(runs[index][0][(step-1)*4+field]===0);
       hits[index]++;
     }
     observed.push(dep);steps.push(step);
   }
   details.push({id,target:x.target,observed,steps});
 }
 need(frequencies.every(n=>n===3)&&!falseAlerts.some(Boolean));
 return {known,n:cases.length,hits,falseAlerts,details};
}
