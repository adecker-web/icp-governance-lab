import filings from '../trace123/filings.json' with {type:'json'};
import observations from '../trace123/observations.json' with {type:'json'};
import releases from '../trace123/releases.json' with {type:'json'};
import programs from './programs.json' with {type:'json'};
import builds from './builds.json' with {type:'json'};
import scan from './scan.json' with {type:'json'};
import sample from '../../benchmarks/v5/sample.json' with {type:'json'};
import distributions from './distributions.json' with {type:'json'};
import {inputs,evaluate} from './model.mjs';
export const sources={filings,observations,releases,programs,builds,scan,sample,distributions};
export function run(){
 const grids=inputs(sources);
 return {grids,results:evaluate(grids)};
}
