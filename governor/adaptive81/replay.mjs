import {step,day} from '../paths80/model.mjs';
import {plan,same} from './model.mjs';
// These values go into a projection, never into the risk forecast.
export function atDelay(c,h){
 const [s,f,...tail]=c.trace;
 let state=s,changed=0,n=0,blocked=0;
 for(const [at,...op] of tail){
  if(at>h*(day/24))break;
  const next=step(state,op);
  if(!next){blocked++;continue}
  n++;if(!same(state,next))changed=1;
  state=next;
 }
 const packet=[[1,1+n,0,changed,0,0],s,f,state];
 return {packet,blocked};
}
export function inspect(packet){
 const [flags,s,f,t]=packet;
 const [status,candidate,result]=plan(packet),out=step(t,f);
 const down=(op)=>op.length>0&&op[0]===0&&t[0]===op[1]&&t[1]===op[2]&&t[2]>op[3];
 return {reason:status[0],guard:status[1],candidate,result,
   changed:!same(s,t),intervened:!!flags[3],newVersion:flags[0]!==flags[1],
   blind:!!out,blindDown:!!out&&down(f),reviewDown:down(candidate)};
}
