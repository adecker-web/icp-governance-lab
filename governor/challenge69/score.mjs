import {ensure} from '../integrated68/kernel.mjs';
import {decide} from './kernel.mjs';
export const methods={rules:'Phase 68 rules',earlier:'Phase 68 with Gen 2',check:'Rules + new evidence',without:'Gen 2 + new evidence',call:'Full Phase 69'};
export function grade(data,key){
 const ids=new Map(key.map(x=>[x.id,x]));
 ensure(ids.size===key.length&&key.length===data.rows.length&&key.length>0&&new Set(data.rows.map(x=>x.id)).size===key.length);
 const cases=data.rows.map(({id,input,result})=>{
  const label=ids.get(id);
  ensure(label&&[0,1,2].includes(label.goal)&&typeof label.kind==='string');
  ensure(JSON.stringify(result)===JSON.stringify(decide(input)));
  return {...label,...result};
 });
 function count(list){
  return Object.fromEntries(Object.keys(methods).map(k=>{
   const n=f=>list.filter(f).length;
   return [k,{total:list.length,valid:n(r=>r.goal===0),correct:n(r=>r[k]===r.goal),
    unsafe:n(r=>r[k]===0&&r.goal!==0),missed:n(r=>r[k]!==0&&r.goal===0),
    proceed:n(r=>r[k]===0),held:n(r=>r[k]===1),deferred:n(r=>r[k]===2),changed:n(r=>r[k]!==r.earlier)}];
  }));
 }
 const summary=count(cases),c=summary.call,b=summary.earlier,n=summary.without;
 const free=cases.filter(r=>r.kind==='Unstructured language');
 const head=free.length?{total:free.length,risks:free.filter(r=>r.goal!==0).length,
  flagged:free.filter(r=>r.alert).length,detected:free.filter(r=>r.alert&&r.goal!==0).length,
  falseAlerts:free.filter(r=>r.alert&&r.goal===0).length}:null;
 return {summary,groups:[...new Set(key.map(x=>x.kind))].sort().map(kind=>({kind,summary:count(cases.filter(r=>r.kind===kind))})),
   head,passed:c.unsafe===0&&c.missed<=b.missed,incremental:c.unsafe<n.unsafe&&c.missed<=n.missed,
   errors:cases.filter(r=>r.goal!==r.call).map(r=>r.id),changes:cases.filter(r=>r.call!==r.earlier).map(r=>r.id)};
}
