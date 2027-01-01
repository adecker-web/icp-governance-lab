import {step} from '../paths80/model.mjs';
import {same} from '../adaptive81/model.mjs';
import {recover} from './model.mjs';
export const modes=['On schedule','Require original predecessor','Wait for completion'];
export function proof(x,j,t){
 const versions=Array.from({length:j},(_,i)=>x[1][1]+i+1);
 return [[j,versions.at(-1),versions.at(-1)+1,0,1,0,0,1,1,1,1],t,versions];
}
// Time zero is the first proposed stage. An event at the deadline wins the race.
// Versions and passing external checks in this simulation are assumptions.
export function scenario(x,ops,event,mode=0){
 if(!ops.length)return {status:'noPlan',missed:0};
 const gap=x[0][1]*3600000000000;
 const goal=ops.reduce(step,x[4]);
 if(!event||event[0]>(ops.length-1)*gap||ops.length===1)return {status:'finished',missed:0,state:goal};
 const [at,...edit]=event,j=Math.max(1,Math.ceil(at/gap)),before=ops.slice(0,j).reduce(step,x[4]);
 if(mode===2)return {status:'waited',missed:0,state:step(goal,edit)??goal};
 const after=step(before,edit);
 if(!after||mode===1&&!same(before,goal))return {status:'blocked',missed:0,state:goal};
 const e=proof(x,j,after),answer=recover(x,e);
 return {status:'interrupted',missed:ops.length-j,before,state:after,e,answer};
}
