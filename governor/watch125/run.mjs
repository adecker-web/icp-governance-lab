import history from './history.json' with {type:'json'};
import builds from './builds.json' with {type:'json'};
import records from './changes.json' with {type:'json'};
import first from './first.json' with {type:'json'};
import control from '../rebuild124/builds.json' with {type:'json'};
import programs from '../rebuild124/programs.json' with {type:'json'};
import observations from '../trace123/observations.json' with {type:'json'};
import examples from '../integrated68/inputs.json' with {type:'json'};
import earlier from '../integrated68/predictions.json' with {type:'json'};
import key from '../integrated68/key.json' with {type:'json'};
import regression from '../challenge69/regression.json' with {type:'json'};
import {inputs,evaluate} from './model.mjs';
export const sources={history,builds,records,first,control,programs,observations,examples,earlier,key,regression};
export function run(){
 const grids=inputs(sources);
 return {grids,results:evaluate(grids)};
}
