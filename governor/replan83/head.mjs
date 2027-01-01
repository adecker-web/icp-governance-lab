import {group} from './prompts.mjs';
// Four action-specific pairs of linear outputs on the frozen 128-bit projection.
// Online normalized least mean squares. Integers and truncation match the Lab.
export const clamp=x=>Math.max(0,Math.min(10000,x));
export function fit(features,phases){
 const signs=features.map(bits=>Array.from(bits,c=>c==='1'?1:-1));
 if(signs.length!==10||features.some(s=>!/^[01]{128}$/.test(s)))throw Error('Invalid encoder');
 const w=Array.from({length:8},()=>Array(128).fill(0));
 const n=Array(4).fill(0),y=Array(8).fill(0),loss=[0,0],updates=[0,0];
 function pred(i,j){
  const row=w[2*group[i]+j];
  return clamp(5000+Math.trunc(row.reduce((s,v,k)=>s+v*signs[i][k],0)/128));
 }
 return phases.map(batch=>{
  for(const [id,i,a,b] of batch){
   if(!Number.isSafeInteger(id)||id<1||!signs[i]||![0,1].includes(a)||![0,1].includes(b)||a>b)throw Error('Bad observation');
   const k=group[i],rate=Math.min(32,n[k]+2);
   for(let j=0;j<2;j++){
    const pos=2*k+j,target=j?b:a,error=10000*target-pred(i,j);
    loss[j]+=error*error;y[pos]+=target;
    const delta=Math.trunc(error/rate);
    if(delta)updates[j]++;
    for(let h=0;h<128;h++)w[pos][h]+=delta*signs[i][h];
   }
   n[k]++;
  }
  const table=group.map((k,i)=>{
   const p=pred(i,0),q=pred(i,1);
   const freq=j=>Math.floor(10000*(1+y[2*k+j])/(n[k]+2));
   return [p,Math.max(p,q),freq(0),freq(1),n[k]];
  });
  return [...table,[...n,...loss,...updates]];
 });
}
export const serialize=(tag,m)=>'SSGI83 '+tag+'\n'+m.flat().map(a=>a.join(',')).join('\n')+'\n';
