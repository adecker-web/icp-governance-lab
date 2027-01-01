// Task 21 is issue. Task 22 is the first eligible 48-hour check.
import {age} from '../intent92/model.mjs';
export const issue=f=>[21,f,0,0,0,0,0,0];
export const query=(r,d)=>[d,r.family,...r.days[d]];
export const daily=['guarded91','intent92','equal','recent'];
export const adoption=['calibrated89','equal','recent'];
export const delayed=['restart89','intent92','equal','recent'];
function gate(t,f,c,method){
 const b=(t+23*method)*13;
 return t===21?[b,b+1+f]:[b,b+1+f,b+4+3*f+c];
}
function shape(d,f,c,r,a){
 const b=598+85*age(d),h=3*f+c,u=2*h+r;
 return [b,b+1+f,b+4+h,b+13+u,b+31+3*u+a];
}
const valid=(x,limits)=>Array.isArray(x)&&x.length===limits.length&&limits.every((n,i)=>
 Number.isSafeInteger(x[i])&&x[i]>=0&&x[i]<=n);
export function fit(rows){
 const m=Array.from({length:1193},()=>[0,0]),seen=new Set();
 for(const row of rows){
  if(!valid(row,[1e9,1,2,21,2,1,2,1,1,1]))throw Error('Training row');
  const [id,e,f,d,c,r,a,y,z,ask]=row;
  if(z>y||ask&&(d<1||d>2)||d===21&&(c||r||a||z||ask))throw Error('Training task');
  const add=(j,v,w)=>{m[j][0]+=v*w;m[j][1]+=w};
  for(const t of ask?[d,22]:[d]){
   const key=id+'/'+t;
   if(seen.has(key))throw Error('Repeated release at horizon');
   seen.add(key);
   for(const k of [0,1])for(const j of gate(t,f,c,k))add(j,y,1+2*k*e);
  }
  if(y&&d<21)for(const j of shape(d,f,c,r,a))add(j,z,1);
 }
 return m;
}
const div=(a,b)=>Math.floor(a/b);
export function forecast(m,x){
 if(!valid(x,[21,2,4,2,1,2,10000,1]))return [[0]];
 const [d,f,s,c,r,a,p,ask]=x;
 if(d===21&&(s||c||r||a||p||ask)||ask&&(d<1||d>2||s!==1))return [[0]];
 if(s>=2)return [[1,d,s,0],[10000,10000],[p,p,p],[p,p],[]];
 const t=ask?22:d;
 const rate=ix=>ix.reduce((u,j,i)=>{
  const [yes,n]=m[j],k=[2,4,6,6,4][i];
  return div(10000*yes+k*u,n+k);
 },5000);
 const g=[0,1].map(k=>rate(gate(t,f,c,k)));
 const [yes,n]=m[13*t];
 if(d===21)return [[1,t,s,0],g,[],[],[yes,n]];
 const active=rate(shape(d,f,c,r,a));
 const adjusted=Math.min(10000,div(10000*p,Math.max(1,g[0])));
 const cold=Number(m[13*d][0]===0);
 const timing=cold?p:div(active+adjusted,2);
 return [[1,t,s,cold],g,[timing,active,adjusted],g.map(q=>div(q*timing,10000)),[yes,n]];
}
export const serial=(tag,m)=>'SSGI93 '+tag+'\n'+m.map(x=>x.join(',')+'\n').join('');
