import {simulate} from '../transitions77/model.mjs';
import flows from '../impact65/model.json' with {type:'json'};
export const day=86400000000000,week=7*day;
export const methods=['lab','noTitle','group','pooled','persist'];
export const actions=['Approve','Reject','Delay','Replace'];
export const types=['GuestOS','Partial rollout','Endpoint','Membership'];
const int=n=>Number.isSafeInteger(n)&&n>=0;
const valid=x=>x.length===3&&x.every(int)&&x[0]<4&&x[1]<=1&&x[2]<16;
function cells([k,r,g]){return [0,k+1,5+k*2+r,13+32*k+16*r+g]}
export function fit(rows){
 const m=Array(423).fill(0);
 for(const [k,r,g,a,b] of rows){
  if(!valid([k,r,g])||![a,b].every(z=>z===0||z===1))throw Error('Invalid training observation');
  for(const i of cells([k,r,g])){m[3*i]++;m[3*i+1]+=a;m[3*i+2]+=b}
 }
 return m;
}
export function forecast(m,x){
 if(!valid(x))return [];
 const [pool,k,r,g]=cells(x),n=i=>m[3*i],out=[];
 for(const j of [1,2]){
  const rate=(i,p,v)=>Math.floor((m[3*i+j]*10000+p*v)/(n(i)+v));
  const p=rate(pool,5000,2),group=n(k)?rate(k,5000,2):p;
  const recent=n(r)===n(k)?group:rate(r,group,8);
  const lab=n(g)===n(r)?recent:rate(g,recent,8);
  out.push(lab,recent,group,p,10000);
 }
 return out;
}
export const serialize=(tag,m)=>'SSGI80 '+tag+'\n'+m.join(',')+'\n';
const same=(l,r)=>l.length===r.length&&l.every((v,i)=>v===r[i]);
const ordered=a=>a.every((v,i)=>v>0&&(!i||a[i-1]<v));
const state=(k,a)=>k===1?a.length===1&&a[0]>0:k===0?a.length===3&&a[0]>0&&a[1]>0&&a[0]!==a[1]&&a[2]<=10000:
 k===2&&a.length>0&&a.length<=128&&ordered(a);
function operation(k,v){
 if(v[0]!==k)return false;
 if(k!==2)return state(k,v.slice(1));
 const [,a,b,...nodes]=v;
 return a+b>0&&a+b<=64&&nodes.length===a+b&&new Set(nodes).size===nodes.length&&ordered(nodes.slice(0,a))&&ordered(nodes.slice(a));
}
export function step(s,v){
 const k=v[0];
 const x=k===2?[2,s.length,v[1],v[2],...s,...v.slice(3)]:[k,...s,...v.slice(1)];
 const [ok,...next]=simulate(x);
 return ok===1&&state(k,next)?next:null;
}
// Each event holds elapsed nanoseconds and a local operation. A blocked attempt is not a write.
export function run(packet){
 if(!Array.isArray(packet)||packet.length<4||packet.length>36||
  packet.some(x=>!Array.isArray(x)||x.length>128||!x.every(int)))return [];
 const [[hours,strict],s,f,a,...changes]=packet,k=f[0];
 if(packet[0].length!==2||hours<1||hours>168||strict>1||!state(k,s)||!operation(k,f))return [];
 const target=step(s,f),alternative=a.length&&operation(k,a)?step(s,a):null;
 if(!target||same(target,s)||(a.length&&(!alternative||same(alternative,s)||same(alternative,target))))return [];
 const wait=hours*(day/24),events=[];
 let previous=0,current=target;
 for(const [at,...op] of changes){
  if(at<previous||at>week||!operation(k,op))return [];
  const after=step(current,op);
  if(!after||same(after,current))return [];
  events.push({at,op,expected:current});previous=at;current=after;
 }
 // Sort stably. Recorded edits precede the delayed request at the same time.
 events.push({at:wait,delay:true},{at:2*day,mark:true},{at:week,end:true});events.sort((a,b)=>a.at-b.at);
 const values=[target,s,s,alternative],blocked=[0,0,0,0],applied=[1,0,0,1],stale=[0,0,0,0],dur=[0,0,0,0],diff=[0,0,0,0];
 let last=0,snap;
 for(const event of events){
  const dt=event.at-last;last=event.at;
  for(let j=0;j<4;j++)if(values[j]){
   if(same(values[j],target))dur[j]+=dt;
   if(!same(values[j],values[1]))diff[j]+=dt;
  }
  if(event.mark)snap=values.slice();
  else if(event.delay){
   stale[2]=Number(!same(values[2],s));
   const next=strict&&stale[2]?null:step(values[2],f);
   if(next){values[2]=next;applied[2]=1}
  }else if(!event.end){
   for(let j=0;j<4;j++)if(values[j]){
    const next=strict&&!same(values[j],event.expected)?null:step(values[j],event.op);
    if(!next)blocked[j]++;else values[j]=next;
   }
  }
 }
 return values.map((v,j)=>v?[applied[j],blocked[j],stale[j],dur[j],diff[j],snap[j].length,...snap[j],...v]:[]);
}
export function describe(raw){
 return raw.map(row=>{
  if(!row.length)return null;
  const [applied,blocked,stale,duration,contrast,n,...z]=row;
  return {applied,blocked,stale,duration,contrast,two:z.slice(0,n),seven:z.slice(n)};
 });
}
export const defaults=[10,90,2500,2500,250000,100000,1000000];
export function supply(x){
 const [y,lag,share,reserve,annual,other,setup]=x;
 if(x.length!==7||!x.every(int)||![1,5,10,20].includes(y)||lag>7300||share>10000||reserve>10000||Math.max(annual,other,setup)>20000000)return [];
 const [gross,burn,provider,awards]=flows.annual;
 const save=t=>Math.floor(Math.min((gross-provider)*(10000-reserve),awards*share)*Math.max(0,t*365-lag)/3650000);
 const ref=(gross-burn)*y;
 return [ref-save(y)+y*annual,ref,ref-save(y-1)+(y-1)*annual,ref-save(y)+y*other+setup,save(y),save(y-1),y*provider];
}
