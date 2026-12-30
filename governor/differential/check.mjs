import {archive} from './history.mjs';
import {compare,families} from './compare.mjs';
import base from './observations.json' with {type:'json'};
import lab from './challenge.json' with {type:'json'};
// One round is a frozen plan with an unseen synthetic application change.
// A match earns no credit in the actual governance study.
export function challenge(){
 const planned=lab.assignments.map(([id,k])=>{
   const p=archive.find(x=>x.id===id),before=base.versions[lab.version],variant=lab.observed[k];
   const inspect=s=>compare(before.runs[s].map(r=>r.flat()),variant.runs[s].map(r=>r.flat()),s);
   const a=inspect(p.plan[2]),b=inspect(1);
   if([0,1,2].some(s=>inspect(s).change!==(k===6?0:1<<k)))throw Error('Unexpected planted outcome');
   return {id,k,label:families[k]||'Unchanged',selected:!!(p.model&a.change),fixed:!!(p.fixed&b.change)};
 });
 const positives=planned.filter(x=>x.k!==6),clean=planned.filter(x=>x.k===6);
 // Rotate the same assignments across all six families to expose how much
 // a single arbitrary pairing can change the apparent winner.
 const rotations=Array.from({length:6},(_,i)=>{
   const count=key=>positives.filter(x=>archive.find(p=>p.id===x.id)[key]&(1<<((x.k+i)%6))).length;
   return [count('model'),count('fixed')];
 });
 const totals=rotations.reduce(([a,b],[u,v])=>[a+u,b+v],[0,0]);
 return {rotations,totals,total:positives.length,model:positives.filter(x=>x.selected).length,fixed:positives.filter(x=>x.fixed).length,
   clean:clean.length,falseAlerts:clean.filter(x=>x.selected||x.fixed).length,planned};
}
