import {ensure} from '../integrated68/kernel.mjs';
import {run} from './search.mjs';
import {states,rules} from './rules.mjs';
import {logits,unpack} from './train.mjs';
import weights from './weights.json' with {type:'json'};
import lineage from './lineage.json' with {type:'json'};
export const best=lineage.winner.round-1,program=lineage.winner.program;
export const labels={order:'Fixed order',optimal:'Optimal uniform search',neutral:'No trained ranking',
 control:'No adaptive challenges',initial:'No program evolution',g1:'Round 1',g2:'Round 2',g3:'Round 3',g4:'Round 4',
 short:'One question',full:'Phase 71',deep:'Up to five questions'};
export function settings(code,x){
 const active=weights.forced[best];
 let w=active,p=program,budget=3;
 switch(code){
  case 'order':p='order';break;
  case 'optimal':p='exact';break;
  case 'neutral':w=null;break;
  case 'control':w=weights.control[best];break;
  case 'initial':p=lineage.initial;break;
  case 'short':budget=1;break;
  case 'deep':budget=5;break;
  case 'full':break;
  default:{
   ensure(/^g[1-4]$/.test(code));
   const round=+code[1]-1;
   w=weights.forced[round];p=lineage.generations[round].selected;
  }
 }
 return {z:w?logits(w,unpack(x)):rules.map(()=>0),p,budget};
}
export function packTrace(r){
 return r.trace.map(x=>x.join('')).join('')+'.'+r.evidence+r.call;
}
export function unpackTrace(str){
 ensure(typeof str==='string'&&/^(?:[0-5][012]){0,5}\.[012]{2}$/.test(str),'Bad transcript');
 const [s,answers]=str.split('.');
 return {trace:Array.from({length:s.length/2},(_,i)=>[+s[2*i],+s[2*i+1]]),evidence:+answers[0],call:+answers[1]};
}
export function predict(row,ask){
 const {id,x,v,z}=row,runs={};
 for(const code of Object.keys(labels)){
  const method=settings(code,x);
  if(code==='full')ensure(z.join()===method.z.join(),'Different model ranking');
  runs[code]=states.map(t=>packTrace(run(t,ask(id,t,method.budget),method.p,code==='full'?z:method.z,v,method.budget)));
 }
 return {id,x,v,z,runs};
}
