import {plan,fit,forecast,same} from '../adaptive81/model.mjs';
import {step,day} from '../paths80/model.mjs';
import training from '../adaptive81/training.json' with {type:'json'};
export const counts=fit(training.data);
export const penalties=[0,500,1500,5000];
export const choices=['By action type','500','1,500','5,000'];
export const titles=['Leave unchanged','As submitted','Outstanding edits','Staged draft'];
export const failures=['Meets local limits','No field change','Invalid on current state','Step exceeds limit','Outside size range','Wrong result','Repeated or unrelated edit','Needs independent review'];
export const limits=[2000,4,8];
export const serialize=(tag,m)=>'SSGI82 '+tag+'\n'+m.join(',')+'\n';
const total=(s,f)=>f[0]===0?Math.max(1,f[3]-start(s,f)):f[0]===2?Math.max(f[1],f[2]):1;
const start=(s,f)=>s[0]===f[1]&&s[1]===f[2]?s[2]:0;
export const kind=f=>f[0]===2?3:f[0]===1?0:f[3]===0||f[3]===10000?2:1;
const flatten=ops=>ops.flatMap(a=>[a.length,...a]);
function balanced(s,f,n,work){
 const ops=[],unit=Math.floor(work/n),more=work%n;
 let offset=0;
 for(let j=0;j<n;j++){
  const end=offset+unit+Number(j<more);
  if(f[0]===0)ops.push([0,f[1],f[2],start(s,f)+end]);
  else{
   const a=f.slice(3,3+f[1]).slice(offset,end),b=f.slice(3+f[1]).slice(offset,end);
   ops.push([2,a.length,b.length,...a,...b]);
  }
  offset=end;
 }
 return ops;
}
function evaluate(s,goal,ops,work,penalty){
 let state=s,largest=0;
 for(const f of ops){
  const next=step(state,f);
  if(!next)return [2,0,0];
  if(same(next,state))return [6,0,0];
  if(f[0]===0){
   const from=start(state,f);
   if(f[3]<from||f[3]-from>limits[0])return [3,0,0];
  }
  if(f[0]===2){
   if(f[1]+f[2]>limits[1])return [3,0,0];
   if(next.length<Math.min(s.length,goal.length)||next.length>Math.max(s.length,goal.length))return [4,0,0];
  }
  largest=Math.max(largest,total(state,f));
  state=next;
 }
 if(!same(state,goal))return [5,0,0];
 const peak=Math.ceil(largest*10000/work);
 return [0,peak,peak+penalty*(ops.length-1)];
}
// Four Phase 81 vectors and [penalty index]. Suggesting a plan can never grant permission.
export function propose(input){
 const packet=Array.isArray(input)?input.slice(0,4):[];
 const [[why,guard],residual]=plan(packet),none=[0,1,0,0,0];
 const invalid=[[guard===1?10:0,guard,0,0,0,0],none];
 if(input?.length!==5||!Array.isArray(input[4])||input[4].length!==1||!Number.isInteger(input[4][0])||input[4][0]<0||input[4][0]>3)return invalid;
 if(!residual.length)return [[why,guard,0,0,0,0],none];
 const [,,raw,s]=packet;
 const f=raw[0]===2?residual:raw;
 const goal=step(s,f);
 if(!goal||same(s,goal))return invalid;
 const p=forecast(counts,[kind(f),0,0])[2];
 const penalty=penalties[input[4][0]]||1500+Math.floor(p/4),work=total(s,f);
 const rows=[none];let winner=0;
 function add(origin,ops){
  const metrics=evaluate(s,goal,ops,work,penalty);
  const row=[origin,...metrics,ops.length,...flatten(ops)];
  rows.push(row);
  if(!row[1]&&(!winner||row[3]<rows[winner][3]))winner=rows.length-1;
 }
 add(1,[raw]);
 if(!same(f,raw))add(2,[f]);
 for(let n=2;n<=Math.min(limits[2],work);n++)add(3,balanced(s,f,n,work));
 return [[why,guard,p,penalty,work,winner],...rows];
}
export function decode(result){
 const [[why,guard,risk,cost,work,index],...rows]=result;
 const drafts=rows.map(([origin,fail,peak,score,n,...v])=>{
  const ops=[];let i=0;
  for(let j=0;j<n;j++){const len=v[i++];ops.push(v.slice(i,i+len));i+=len}
  if(i!==v.length)throw Error('Invalid draft');
  return {origin,fail,peak,score,ops};
 });
 return {why,guard,risk,cost,work,index,drafts,winner:index?drafts[index]:null};
}
function advance(before,op,observation){
 if(!observation||observation.held||observation.pending||observation.reversed||observation.age<0||
    !Number.isSafeInteger(observation.age)||observation.age>120||!Number.isSafeInteger(observation.version)||
    observation.version<1||observation.version!==observation.expected||!Array.isArray(observation.state)||
    !same(before,observation.state)||observation.health!==true||observation.capacity!==true||
    observation.dependencies!==true||observation.independent!==true)return null;
 return step(before,op);
}
export function interruption(c,winner,hours){
 if(!winner)return null;
 const first=c.trace[2]?.[0];
 for(let j=1;j<winner.ops.length;j++)if(first!==undefined&&first<=j*hours*(day/24))return winner.ops.length-j;
 return 0;
}
// Model a single checkpoint on the selected path. There is no submit or write method.
// The caller supplies checked observations for the whole prefix, never a free-form replacement edit.
export function rehearse(input,observations){
 const {winner}=decode(propose(input));
 if(!winner||!Array.isArray(observations)||observations.length>winner.ops.length)return null;
 let state=input[3],v=input[0][1];
 for(const [j,o] of observations.entries()){
  if(!o||o.stage!==j+1||o.version!==v||o.held!==false||o.pending!==false||o.reversed!==false)return null;
  state=advance(state,winner.ops[j],o);if(!state)return null;
  if(j+1<observations.length){
   if(!Number.isSafeInteger(o.written)||o.written<=v)return null;
   v=o.written;
  }
 }
 return state;
}
