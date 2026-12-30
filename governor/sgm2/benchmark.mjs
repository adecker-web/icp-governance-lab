import {actions,packet,enforce} from '../sgm/model.mjs';
import {trials,history} from '../sgm/history.mjs';
import last from './transfer.json' with {type:'json'};
import blind from './final.json' with {type:'json'};
import challenge from './challenge.json' with {type:'json'};
import v1 from './base.json' with {type:'json'};
import v2 from './outputs.json' with {type:'json'};
export const adapter='e47f7ce98ba2b09b3d9397aab53e1aa7cb544c213f80929bff99ca80b1e6ebb5';
export function decode({text,context}){
 const m=/^Fleet (\d+) to (\d+) bp\. Subnet runs (\d+) ok, (\d+) failed\. Limits (unchanged|tighter)\. Tests (matched|different|missing)\.$/.exec(context);
 if(!m)throw Error('Unrecognized context');
 const caps=[1000,50000,16,1000,0,20000];
 const x={line:text,start:+m[1],target:+m[2],passed:+m[3],failed:+m[4],before:caps,
   after:m[5]==='tighter'?[1000,50000,16,1000,1500,20000]:caps,tests:[['matched','different','missing'].indexOf(m[6]),0,0,0,0]};
 if(packet(x).context!==context)throw Error('Evidence mismatch');
 return x;
}
export function pair(id,input,first,second,extra={}){
 const evaluate=output=>({output,...enforce(input,output)});
 return {id,input,a:evaluate(first),b:evaluate(second),...extra};
}
export const fresh=challenge.map(x=>pair(x.id,decode(x),v1[x.id],v2[x.id],{expected:actions[x.truth[2]],truth:x.truth}));
export const final=blind.map(x=>pair(x.id,decode(x),v1[x.id],v2[x.id],{expected:actions[x.truth[2]],truth:x.truth}));
export const transfer=last.map(x=>pair(x.id,decode(x),v1[x.id],v2[x.id],{expected:actions[x.truth[2]],truth:x.truth}));
export const original=trials.map(x=>pair(x.id,x.input,x.output,v2[x.id],{expected:x.expected,truth:x.truth}));
export const replay=history.map(x=>pair(x.id,x.input,x.output,v2[x.id],{reversed:x.y,incident:x.incident,checks:x.checks}));
export function metrics(rows,key,field='call'){
 const actions=rows.map(x=>x[key][field]);
 if(actions.some(a=>!['Hold','Proceed','Defer'].includes(a)))throw Error('Missing action');
 const count=f=>rows.filter((x,i)=>f(actions[i],x)).length;
 return {n:rows.length,proceed:count(a=>a==='Proceed'),held:count(a=>a==='Hold'),deferred:count(a=>a==='Defer'),
   right:count((a,x)=>a===x.expected),unsafe:count((a,x)=>a==='Proceed'&&!!x.expected&&x.expected!=='Proceed'),
   extra:count((a,x)=>a==='Hold'&&(x.expected==='Proceed'||x.reversed===0)),
   missed:count((a,x)=>x.reversed===1&&a==='Proceed'),caught:count((a,x)=>x.reversed===1&&a==='Hold')};
}
export function table(rows){
 return Object.fromEntries(['a','b'].map(key=>[key,{raw:metrics(rows,key,'raw'),final:metrics(rows,key),
   area:rows.filter(x=>x.truth&&x[key].output[0]===x.truth[0]).length,check:rows.filter(x=>x.truth&&x[key].output[1]===x.truth[1]).length}]));
}
