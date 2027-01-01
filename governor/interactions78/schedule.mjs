// An integer denotes one canonical revision or node within this single bundle.
// A step's leading opcode is 0 (rollout), 1 (GuestOS), or 2 (member set).
import {simulate} from '../transitions77/model.mjs';
const integer=n=>Number.isSafeInteger(n)&&n>=0;
export function valid(b){
 if(!Array.isArray(b)||b.length<2||b.length>5||b.some(r=>!Array.isArray(r)||!r.length||r.length>128||!r.every(integer)))return false;
 const [initial,...ops]=b,k=ops[0][0];
 if(ops.some(r=>r[0]!==k))return false;
 if(k===1)return initial.length===1&&initial[0]>0&&ops.every(r=>r.length===2&&r[1]>0);
 const pair=v=>v.length===3&&v[0]&&v[1]&&v[2]<=10000;
 if(k===0)return !!pair(initial)&&ops.every(r=>pair(r.slice(1)));
 const ordered=v=>v.every((x,i)=>x>0&&(!i||x>v[i-1]));
 return k===2&&ordered(initial)&&ops.every(r=>r.length>=4&&r[1]+r[2]+3===r.length&&ordered(r.slice(3,3+r[1]))&&
  ordered(r.slice(3+r[1]))&&new Set(r.slice(3)).size===r.length-3);
}
function step(state,r){
 if(!state.length)return [];
 const v=r[0]===2?[2,state.length,r[1],r[2],...state,...r.slice(3)]:[r[0],...state,...r.slice(1)];
 return simulate(v).slice(1);
}
// Each row is path length, one-based step ordinals, and resulting field.
// Empty result denotes an impossible path. Subsets with that step omitted remain separate.
export function explore(b){
 if(!valid(b))return [];
 const rows=[];
 function visit(path,state){
  rows.push([path.length,...path,...state]);
  for(let j=1;j<b.length;j++)if(!path.includes(j))visit([...path,j],step(state,b[j]));
 }
 visit([],b[0]);return rows;
}
export function analyze(b,rows=explore(b)){
 if(!rows.length)return null;
 const n=b.length-1,all=[],final=new Set(),focal=new Set(),impossible=[];
 let ordered=[],alone=[];
 for(const [m,...r] of rows){
  const path=r.slice(0,m),state=r.slice(m);
  if(!state.length)impossible.push(path);
  if(m===n){
   if(state.length)final.add(state.join());
   if(path.every((k,i)=>k===i+1))ordered=state;
   all.push({path,state});
  }
  if(path.at(-1)===n&&state.length){
   focal.add(state.join());
   if(m===1)alone=state;
  }
 }
 const legal=all.filter(r=>r.state.length).length;
 return {alone,ordered,paths:rows.length,invalid:impossible.length,full:all.length,legal,final:final.size,
  focal:focal.size,conflict:!legal,orderSensitive:legal>0&&(legal<all.length||final.size>1),uncertain:focal.size>1};
}
export function guarded(b,prior,external){
 return prior!==false||external!==false||b.length!==2||!analyze(b)?.alone.length;
}
