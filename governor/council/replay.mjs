import {resolve} from './plan.mjs';
import pairs from '../adaptive/pairs.json' with {type:'json'};
import pins from '../differential/digests.json' with {type:'json'};
import {encode} from '../adaptive/compare.mjs';
export const packet=(x,runs)=>encode(x,resolve(x),[pins[x.old],pins[x.next]],runs);
export {pairs};
