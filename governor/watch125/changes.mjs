import {transition} from '../trace123/model.mjs';
const check=(a,b)=>{if(a!==b)throw Error('Inconsistent version evidence')};
export function step(p,steps){
 const [index]=transition({role:p.role,hash:p.digest},steps);
 return index>0?{index,prior:steps[index-1][p.role-1]}:null;
}
// Only compare names actually found in the two binaries. A name cannot prove
// authorization, argument compatibility or behavior.
export function changes(p,record,programs,steps){
 const prior=step(p,steps);
 if(!prior)return null;
 const {summary,before,id}=record;
 check(p.id,id);
 check(before.digest,prior.prior);
 const after=programs.find(v=>v.id===p.id);
 check(after.digest,p.digest);check(after.module,p.module);
 return {id,...prior,...methods(before,after,summary)};
}
export function methods(before,after,summary){
 const diff=(a,b)=>a.exports.filter(x=>!b.exports.includes(x)).sort();
 const added=diff(after,before),removed=diff(before,after);
 const tokens=new Set(summary.match(/[a-zA-Z_][a-zA-Z_0-9]*/g));
 const mentioned=[...added,...removed].filter(x=>tokens.has(x.split(' ').at(-1)));
 return {added,removed,mentioned,interfaceChanged:before.service!==after.service};
}
