import {history as stages} from '../rollback/history.mjs';
import limits from '../rollback/limits.json' with {type:'json'};
import outputs from './outputs.json' with {type:'json'};
import {select,probes,decide} from './probes.mjs';
export const history=stages.map(x=>{
 const [primary,secondary,shape,margin,tokens]=outputs[x.id];
 const output={primary,secondary,shape,margin,tokens};
 const a=limits[x.old].caps,b=limits[x.next].caps,plan=select(a,b,output);
 const tests=probes(a,b,plan);
 const {action,chance}=decide(x.prob[2],x.rules,x.prob[4],tests);
 return {...x,plan,output,tests,action,prob:[...x.prob,chance]};
});
