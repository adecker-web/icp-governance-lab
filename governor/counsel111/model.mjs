import {fit,predict as prior,evidence} from '../dissent110/model.mjs';
const side=p=>p>=5000;
const integer=n=>Number.isSafeInteger(n)&&n>=0;
const inc=(m,p,n=1)=>m.set(p,(m.get(p)??0)+n);
export function bank(data,withoutTrain=0,withoutMemory=0){
 const split=data.train[34].code[0],rows=data.train.filter(v=>v.id!==withoutTrain);
 const archive=data.archive.filter(x=>x[13]!==withoutMemory);
 const ids=[...new Set(archive.map(r=>r[13]))];
 const models=[0,...rows.map(r=>r.id)].map(id=>fit(rows.filter(r=>r.id!==id).map(r=>r.code),archive,split));
 return {models,ids,total:models.length*(1+ids.length)};
}
// Omission of an ineligible lesson has the same result as keeping it.
// Retain its multiplicity without looking at its label.
export function packet({models,ids},x){
 const dist=new Map();
 for(const m of models){
  const a=prior(m,x);
  if(!a[0])throw Error('Invalid input');
  const eligible=a[4]>=4?[]:evidence(m,x).earlier.map(r=>r[0]);
  inc(dist,a[2],1+ids.length-eligible.length);
  for(const omit of eligible)inc(dist,prior(m,x,{omit})[2]);
 }
 return [...x,...[...dist].sort(([a],[b])=>a-b).flat()];
}
export function combine(p,q,lo,med,hi,count,total){
 const raw=Math.floor((6*med+lo+hi)/8);
 const veto=side(raw)!==side(p)&&(side(q)===side(p)||10*count<9*total);
 return [veto?(side(p)?5000:4999):raw,Number(veto)];
}
// The histogram is derived evidence, never a trusted observation.
// Every official caller binds it to a full replay of the numbered fits.
export function predict(model,x,total=1272){
 if(!Array.isArray(x)||x.length<17||x.length>15+2*total||x.length%2!==1||!x.every(integer))return [0];
 const a=prior(model,x.slice(0,15));
 if(!a[0])return [0];
 const [,,q,p,status]=a;
 let n=0,rev=0,last=-1,m1=0,m2=0,has=false;
 const first=Math.ceil(total/2),second=Math.floor(total/2)+1;
 for(let i=15;i<x.length;i+=2){
  const v=x[i],k=x[i+1];
  if(v<=last||!k||k>total||v<x[4]||v>x[2]||Math.abs(v-p)>2500||
     (side(p)?v>p:v<p)||(status===5&&v!==p))return [0];
  if(n<first&&n+k>=first)m1=v;
  if(n<second&&n+k>=second)m2=v;
  if(side(v)!==side(p))rev+=k;
  if(v===q)has=true;
  last=v;n+=k;
 }
 if(n!==total||!has)return [0];
 const med=Math.floor((m1+m2)/2);
 const [r,veto]=combine(p,q,x[15],med,last,rev,total);
 return [1,a[1],status>=4?p:r,p,status,q,x[15],med,last,rev,n,Number(side(x[15])!==side(last)),veto];
}
