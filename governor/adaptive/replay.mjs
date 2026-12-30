import {generate} from './plan.mjs';
import answers from './outputs.json' with {type:'json'};
import pairs from './pairs.json' with {type:'json'};
import pins from '../differential/digests.json' with {type:'json'};
import {encode} from './compare.mjs';
export function replay(id){
 return generate(...[0,1].map(i=>{
   const [primary,secondary,shape]=answers[id+'-'+i];
   return {primary,secondary,shape};
 }));
}
export const packet=(x,runs)=>encode(x,replay(x.id),[pins[x.old],pins[x.next]],runs);
export {pairs};
