import {generate} from './plan.mjs';
import answers from './outputs.json' with {type:'json'};
import pairs from '../adaptive/pairs.json' with {type:'json'};
import pins from '../differential/digests.json' with {type:'json'};
import {encode} from './compare.mjs';
export const replay=id=>generate(...answers[id].slice(0,3));
export const packet=(x,runs)=>encode(x,replay(x.id),[pins[x.old],pins[x.next]],runs);
export {pairs};
