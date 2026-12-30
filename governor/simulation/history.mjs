import {history as earlier} from '../learning/history.mjs';
import times from '../learning/times.json' with {type:'json'};
import {startShare,decide,toInput} from './model.mjs';
// Only earlier successful executions can supply the starting split.
// No outcome or later deployment enters the scenario.
export const history=earlier.map(x=>{
 const prev=times.filter(v=>v[0]<Number(x.id)&&v[3]<x.filed).sort((a,b)=>b[3]-a[3]||b[0]-a[0])[0];
 if(!prev)throw Error('No previous execution #'+x.id);
 const start=startShare({old:prev[4],next:prev[5],bp:prev[6]},{old:x.old,next:x.version,bp:x.bp});
 const input=toInput(start,x.prob,x.bp),simulation=decide(input);
 return {...x,input,simulation,origin:String(prev[0]),prob:[...x.prob,simulation.chance]};
});
