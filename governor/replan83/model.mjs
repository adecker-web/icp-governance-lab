import {propose,decode,kind} from '../drafts82/model.mjs';
import {same} from '../adaptive81/model.mjs';
import {step} from '../paths80/model.mjs';
import {prompt} from './prompts.mjs';
import model from './model.json' with {type:'json'};
export const names=['Adaptive','Phase 82','Fewest stages','Action rate','Frozen head'];
export const limits=[1,6],charges=[5000,20000,50000];
export const validNat=v=>Number.isSafeInteger(v)&&v>=0;
export const risk=(n,p)=>Math.min(10000,Math.max(0,n-1)*p);
const blank=(held=false)=>[[held?10:0,held?1:2,0,0,0,0,0,0,0,0,0,0,0,0,0]];
// [training checkpoint, interval in hours] followed by four Phase 81 vectors.
// Header = reason, guard, prompt+1, fitted 1h/6h, action 1h/6h, extra review cost,
// selected indices in names order, adjusted score, selected stage count. Index 0 means no draft.
export function advise(x){
 const held=x?.[1]?.[5]===1;
 if(!Array.isArray(x)||x.length!==5||!Array.isArray(x[0])||x[0].length!==2||
    !validNat(x[0][0])||x[0][0]>2||!limits.includes(x[0][1]))return blank(held);
 const [[which,gap],...packet]=x;
 const d=decode(propose([...packet,[0]]));
 if(!d.winner){const out=blank(held);out[0][0]=d.why;return out}
 const i=prompt(packet[2]),p=model[which][i],j=Number(gap===6);
 const items=d.drafts.flatMap((a,index)=>a.fail?[]:[{index,...a}]);
 const best=prob=>items.map(a=>({...a,price:a.score+2*risk(a.ops.length,prob)}))
  .sort((a,b)=>a.price-b.price||a.ops.length-b.ops.length||a.index-b.index)[0];
 const chosen=best(p[j]),action=best(p[2+j]),frozen=best(model[0][i][j]);
 return [[d.why,d.guard,i+1,...p.slice(0,4),d.cost,chosen.index,d.index,items[0].index,action.index,
  frozen.index,chosen.price,chosen.ops.length],...chosen.ops];
}
export function inspect(x){
 const [meta,...ops]=advise(x);
 const drafts=decode(propose([...x.slice(1),[0]])).drafts;
 const [why,guard,token,p1,p6,a1,a6,cost]=meta;
 return {why,guard,token,p1,p6,a1,a6,cost,ops,price:meta[13],plans:meta.slice(8,13).map(i=>i?drafts[i]:null)};
}
export const stops=['No usable change','New draft for review','Target already reached','Lost completed work','Stale or inconsistent evidence','Earlier hold','Earlier deferral','Competing work','Release or target conflict','Missing independent checks','Observation changed then returned'];
// Reconstruct the exact completed prefix. The refreshed state must use the same ID
// dictionary. Evidence [completed, expected version, latest version, age, changed,
// pending, prior guard, health, capacity, dependencies, independent review], refreshed state and a strictly increasing prefix of write versions.
export function recover(x,e){
 const [m,...ops]=advise(x);
 const hold=m[1]===1||e?.[0]?.[6]===1;
 const stop=k=>[[k,hold?1:2]];
 if(hold)return stop(5);
 if(m[0]===11||e?.[0]?.[6]===2)return stop(6);
 if(!ops.length||!Array.isArray(e)||e.length!==3||e.some(a=>!Array.isArray(a)||!a.every(validNat))||
    e[0].length!==11||e[1].length>128)return stop(4);
 const [[j,v,end,age,changed,pending,prior,...checks],t,versions]=e;
 if(j<1||j>=ops.length||versions.length!==j||v!==versions.at(-1)||
    versions.some((n,i)=>n<=(i?versions[i-1]:x[1][1]))||end<=v||age>120||changed!==1||prior||pending>1)return stop(4);
 if(pending)return stop(7);
 if(checks.some(a=>a!==1))return stop(9);
 const s=ops.slice(0,j).reduce(step,x[4]),goal=ops.reduce(step,x[4]),f=x[3];
 if(same(s,t))return stop(10);
 let next=f;
 if(kind(f)===3){
  const done=ops.slice(0,j);
  if(done.some(a=>a.slice(3,3+a[1]).some(n=>!t.includes(n))||a.slice(3+a[1]).some(n=>t.includes(n))))return stop(3);
  const plus=goal.filter(n=>!s.includes(n)),minus=s.filter(n=>!goal.includes(n));
  next=[2,plus.length,minus.length,...plus,...minus];
 }else if(t.length!==3||s[0]!==t[0]||s[1]!==t[1]||t[2]<s[2]||t[2]>goal[2])return stop(8);
 const updated=[x[0],[v,end,age,1,0,0],s,next,t];
 const out=advise(updated);
 if(out[0][0]===2)return stop(2);
 if(!out[0][14])return stop(0);
 return [[1,2],...out];
}
