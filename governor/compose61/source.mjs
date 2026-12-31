// Reference data generator, isolated from the reader.
import {decodeAll,transcript,replay} from '../repair60/evidence.mjs';
import plan from '../repair60/plan.json' with {type:'json'};
const roots=decodeAll(plan);
export const states=[0,1,2,5,8],active=states.slice(1);
export const witness=[1,2,5,8,1,0,1,0,2,5];
// One intervention distinguishes the four edit types. Start with permission
// and supply a replacement duty. Observe only the resulting contribution.
export function observed(y,original,proposal){
 if(y===6)return original;
 if(y===7)return 0;
 if(y===8)return [0,2,1,8,5][states.indexOf(original)];
 if(y===9)return proposal;
 throw Error('Unknown operation');
}
export function lesson(slot,truth,offset){
 const kind=['command','link','effects1'][slot];
 const root=roots[kind],bad=[0,1,2].filter(j=>j!==offset%3);
 const {steps}=transcript(root,truth,bad);
 const z=replay(root,steps);
 if(z.value!==truth||z.size!==1||steps.length<3)throw Error('Unresolved lesson');
 return {slot,steps:steps.map(([j,b])=>2*j+b),t:truth};
}
export function vocab(groups){
 return Object.fromEntries(groups.flatMap((g,y)=>g.map(s=>[s,y])));
}
export const slot=y=>y<4?0:y<6?1:2;
export function checkTerms(groups){
 const map={},terms=[];
 for(const [i,[s,y]] of Object.entries(vocab(groups)).sort(([a],[b])=>a<b?-1:a>b?1:0).entries()){
  const q=lesson(slot(y),witness[y],i);
  const options=witness.map((v,j)=>[j,v]).filter(([k,t])=>slot(k)===q.slot&&t===q.t);
  if(options.length!==1)throw Error('Ambiguous slot');
  map[s]=options[0][0];
  terms.push({s,...q});
 }
 return {map,terms,cost:terms.reduce((n,q)=>n+q.steps.length,0)};
}
