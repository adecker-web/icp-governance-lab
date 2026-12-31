// Browser implementation of the certified action heads. Topic assignments come
// from the full decoder run for the selected sentence prefix. No network requests.
import {resolve} from './oracle.mjs';
import {actions} from '../sgm/model.mjs';
import {veto} from '../gen51/gate.mjs';
import {digest} from '../economics/format.mjs';
import receipt from './receipt.json' with {type:'json'};
const F=296,H=24,first=576+4*1536+4*576+8*1088+8;
const base=first+8*H*19;
const round=Math.fround;
const sizes=[4,5,4,3,3,3,3,7];
const need=ok=>{if(!ok)throw Error('Unexpected input or model bytes')};
export async function loadModel(checkpoint=receipt.checkpoint){
 const bytes=Uint8Array.from(atob(checkpoint),c=>c.charCodeAt(0));
 need(bytes.length===142408&&await digest(bytes)==='27359b1babe2f5f29514b1784fe8359f12a5cfa3f8baf2541c903701a503f0e1');
 const raw=new DataView(bytes.buffer);
 const w=Float32Array.from({length:bytes.length/4-10},(_,i)=>raw.getFloat32(i*4,true));
 const stats=Array.from({length:10},(_,i)=>raw.getUint32(w.length*4+4*i,true));
 function product(a,pos,length){
  let sum=0;
  for(let k=0;k<length;k++)sum=round(sum+round(a[k]*w[pos+k]));
  return sum;
 }
 function choice(inputs,offset,d){
  const z=[0,1,2].map(k=>product(inputs,offset+k*d,d));
  return z.indexOf(Math.max(...z));
 }
 function run(topic,x){
  need(Number.isInteger(topic)&&topic>=0&&topic<8&&Array.isArray(x)&&x.length>=3&&x.length<=7);
  need(Array.from(x).every(q=>q===null||Number.isSafeInteger(q)&&q>=0&&q<=99999));
  const f=new Float32Array(F);
  const scale=Math.max(1,...x.map(q=>q??0));
  x.forEach((q,j)=>{
   if(q===null)f[14]=1;
   else{f[j]=q/scale;f[7+j]=1}
  });
  f[15]=1;
  const hidden=Float32Array.from({length:H},(_,j)=>Math.max(0,product(f,first+topic*H*19+j*16,16)));
  const literal=choice(hidden,first+topic*H*19+16*H,H);
  for(let code=1;code<=121;code++){
   let v=code,s=0,ok=true;
   for(let j=0;j<5;j++){
    const d=(v+1)%3-1;v=(v-d)/3;
    if(d&&x[j]==null)ok=false;
    s+=d*(x[j]??0);
   }
   if(ok){f[16+2*(code-1)]=+(s===0);f[17+2*(code-1)]=Math.sign(s)/4}
  }
  let n=258;
  for(let j=0;j<7;j++)for(let i=0;i<j;i++)f[n++]=+(x[j]!=null&&x[j]===x[i]);
  const count=new Set(x.slice(0,5).filter(q=>q!=null)).size;
  const peak=Math.max(0,...x.filter(q=>q!=null).map(q=>x.filter(v=>v===q).length));
  f[279+count]=1;f[285+peak]=1;f[293]=3*f[14];
  const student=choice(f,base+topic*3*F,F);
  const reinforced=choice(f,base+(8+topic)*3*F,F);
  return {literal,student,reinforced};
 }
 function simulate(record,x){
  need(x.length===sizes[record.topic]);
  const predictions=run(record.tuned,x);
  const proof=resolve(record.topic,x);
  const combined=actions.indexOf(veto(actions[predictions.reinforced],actions[proof]));
  return {...predictions,proof,combined};
 }
 return {run,simulate,stats};
}
