import filings from './filings.json' with {type:'json'};
import history from './history.json' with {type:'json'};
import observations from './observations.json' with {type:'json'};
import releases from './releases.json' with {type:'json'};
import comparison from './comparison.json' with {type:'json'};
import {inputs,evaluate} from './model.mjs';
export const sources={filings,history,observations,releases,comparison};
export function run(){
 const grids=inputs(sources);
 return {grids,results:evaluate(grids)};
}
