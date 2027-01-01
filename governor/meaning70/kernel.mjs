import {ensure,evaluate,join,actions} from '../integrated68/kernel.mjs';
import {model} from './fit.mjs';
import records from './register.json' with {type:'json'};
export {actions};
export const cutoff=500;
const pos=x=>Number.isSafeInteger(x)&&x>0&&x<1000000;
export function request(ref){
 if(ref===undefined)return [];
 // A supplied but incomplete reference must never turn into no obligation.
 if(!ref||!['ref','subject','action'].every(k=>pos(ref[k]))||
    Object.keys(ref).length!==3)return [0,0,0];
 return [ref.ref,ref.subject,ref.action];
}
export function lookup(query,docket=records){
 if(!query.length)return 0;
 ensure(query.length===3);
 const [id,subject,action]=query,found=docket.filter(r=>r.ref===id);
 if(found.length!==1)return 2;
 const item=found[0];
 if(item.subject!==subject||item.action!==action||item.published>=cutoff||item.until<=cutoff)return 2;
 const state=[null,0],times=new Map();
 for(const [when,lane,on] of [...item.changes].sort((a,b)=>a[0]-b[0])){
  if(when>cutoff)continue;
  const k=when+'-'+lane;
  if(times.has(k)&&times.get(k)!==on)return 2;
  times.set(k,on);state[lane]=on;
 }
 return state[1]===1||state[0]===0?1:state[0]===1?0:2;
}
export function interpret(events,weights=model.weights){
 ensure(Array.isArray(events)&&events.length>0&&events.length<=10);
 const state=[null,false];
 let unknown=false;
 for(const r of events){
  ensure(Array.isArray(r)&&r.length===2);
  const [lane,op]=r;
  ensure([0,1,2].includes(lane)&&Number.isInteger(op)&&op>=0&&op<3+weights.length&&((lane===2)===(op===0)));
  if(!op||op>2&&!weights[op-3]){unknown=true;continue}
  state[lane]=op<3?op===1:weights[op-3]>0;
 }
 if(unknown)return 2;
 return state[0]===false||state[1]?1:state[0]===true?0:2;
}
export function decide({events,v,query}){
 const [fixed,gen]=evaluate(v);
 const language=interpret(events),record=lookup(query);
 const disabled=interpret(events,model.weights.map(()=>0));
 return {language,record,gen,untrained:join(gen,disabled,record),
  unverified:join(gen,language),fixed:join(fixed,language,record),call:join(gen,language,record)};
}
export const wire=d=>[d.language,d.record,d.gen,d.untrained,d.unverified,d.fixed,d.call];
