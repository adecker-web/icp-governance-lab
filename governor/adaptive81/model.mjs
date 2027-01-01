import {step} from '../paths80/model.mjs';
export const sparse=[24,72,168],dense=[1,6,24,48,72,168],schedule=p=>p>=2000?dense:sparse;
export const names=['Lab','No titles','Action type','Pooled rate','No change'];
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const valid=x=>Array.isArray(x)&&x.length===3&&x.every(nat)&&x[0]<4&&x[1]<2&&x[2]<16;
function cells([k,r,g]){return [0,k+1,5+k*2+r,13+32*k+16*r+g]}
export function fit(rows){
 const m=Array(282).fill(0);
 for(const [k,r,g,y] of rows){
  if(!valid([k,r,g])||![0,1].includes(y))throw Error('Invalid training observation');
  for(const j of cells([k,r,g])){m[2*j]++;m[2*j+1]+=y}
 }
 return m;
}
export function forecast(m,x){
 if(!valid(x))return [];
 const [pool,k,r,g]=cells(x),n=i=>m[2*i];
 const rate=(i,p,w)=>Math.floor((m[2*i+1]*10000+p*w)/(n(i)+w));
 const base=rate(pool,5000,2),kind=n(k)?rate(k,5000,2):base;
 const refine=(i,b,p)=>!n(i)||n(i)===n(b)?p:rate(i,p,8);
 const recent=refine(r,k,kind);
 return [refine(g,r,recent),recent,kind,base,0];
}
export const serialize=(tag,m)=>'SSGI81 '+tag+'\n'+m.join(',')+'\n';
export const labels=['Missing evidence','Retain for review','Already satisfied','Rollout passed target','Different revision','Refresh evidence','Rebuild membership','Restage rollout','Review rollback','Competing request','Earlier hold','Earlier deferral','Observation expired','Changed then restored'];
export const same=(x,y)=>x.length===y.length&&x.every((v,i)=>v===y[i]);
const ordered=a=>a.every((v,i)=>v>0&&(!i||a[i-1]<v));
const state=(k,a)=>k===1?a.length===1&&a[0]>0:k===0?a.length===3&&a[0]>0&&a[1]>0&&a[0]!==a[1]&&a[2]<=10000:
 k===2&&a.length>0&&a.length<=128&&ordered(a);
const pair=(v,f)=>v[0]===f[1]&&v[1]===f[2];
const code=(reason,op=[],effect=[])=>[[reason,reason===10?1:2],op,effect];
// [filing version, latest version, age in seconds, intervening field change, competing work, previous guard], filing state, request, fresh state.
// The guard can only retain a hold (1) or defer (2). A plan is never an authorization.
export function plan(packet){
 const flags=packet?.[0];
 if(flags?.[5]===1)return code(10);
 if(!Array.isArray(packet)||packet.length!==4||packet.some(v=>!Array.isArray(v)||v.length>128||!v.every(nat)))return code(0);
 const [[start,end,age,changed,pending,prior],s,f,t]=packet,k=f[0];
 if(flags.length!==6||!start||end<start||changed>1||pending>1||prior>2||
    !state(k,s)||!state(k,t)||end===start&&(changed||!same(s,t))||!same(s,t)&&!changed)return code(0);
 if(k!==2&&!state(k,f.slice(1)))return code(0);
 if(k===2&&(f.length<4||f[1]+f[2]+3!==f.length||f.length>67||
    !ordered(f.slice(3,3+f[1]))||!ordered(f.slice(3+f[1]))||new Set(f.slice(3)).size!==f.length-3))return code(0);
 if(!step(s,f))return code(0);
 if(prior===2)return code(11);
 if(age>120)return code(12);
 if(pending)return code(9);
 if(changed&&same(s,t))return code(13);
 const refresh=end!==start;
 if(k===1){
  if(t[0]===f[1])return code(2);
  if(!same(s,t))return code(4);
 }else if(k===0){
  if(pair(s,f)&&s[2]>f[3])return code(8);
  if(pair(t,f)&&t[2]>=f[3])return code(t[2]===f[3]?2:3);
  if(!same(s,t)&&(!pair(t,f)||!pair(s,f)||t[2]<s[2]))return code(4);
  if(!same(s,t)){
   const next=[...f.slice(0,3),Math.min(t[2]+2000,f[3])];
   return code(7,next,step(t,next));
  }
 }else{
  const add=f.slice(3,3+f[1]).filter(x=>!t.includes(x)),remove=f.slice(3+f[1]).filter(x=>t.includes(x));
  if(!add.length&&!remove.length)return code(2);
  if(!same(s,t)){
   const op=[2,add.length,remove.length,...add,...remove],result=step(t,op);
   return result?code(6,op,result):code(0);
  }
 }
 const next=step(t,f);
 return next?code(refresh?5:1,f,next):code(0);
}
