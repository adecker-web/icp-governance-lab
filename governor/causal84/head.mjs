import {prompt,group} from '../replan83/prompts.mjs';
import {days} from './effect.mjs';
import {plan} from '../adaptive81/model.mjs';
export const labels=['Gen 2','Without language','Action family','Pooled','Always present','Always absent'];
export const targets=['Target present','Never changed','Forced difference','Possible difference'];
export const cutoff=Date.parse('2026-05-01T00:00:00Z')/1000;
export const family=u=>group[Math.floor(u/3)];
export function feature(s,f){
 const size=f[0]===1?1:f[0]===2?f[1]+f[2]:Math.abs(f[3]-(s[0]===f[1]&&s[1]===f[2]?s[2]:0));
 const band=f[0]===0?(size<=1000?0:size<=2000?1:2):size<=1?0:size<=4?1:2;
 return 3*prompt(f)+band;
}
// Count closure per horizon. The output includes effective-group support before smoothing.
export function fit(rows,features){
 if(features.length!==10||features.some(v=>!/^[01]{128}$/.test(v)))throw Error('Bad features');
 const matches=(i,j)=>Array.from(features[Math.floor(i/3)]).filter((v,k)=>v===features[Math.floor(j/3)][k]).length;
 const per=days.map((_,h)=>{
  const groups=Array.from({length:30},()=>[0,0,0,0,0]);
  for(const [u,...codes] of rows){
   if(!groups[u]||!codes.length||codes.length>4)throw Error('Bad input');
   if(h>=codes.length)continue;
   const v=codes[h];
   if(!Number.isInteger(v)||v<0||v>31||(v&2)&&!(v&1)||(v&4)&&!(v&8))throw Error('Bad label');
   const g=groups[u];g[0]++;for(let j=0;j<4;j++)g[j+1]+=(v>>j)&1;
  }
  return groups;
 });
 return Array.from({length:30},(_,i)=>{
  let prior=[10000,10000,10000,10000];
  return per.map(groups=>{
   const sums=fn=>groups.reduce((s,v,j)=>s.map((z,l)=>z+v[l]*fn(j)),[0,0,0,0,0]);
   const pool=sums(()=>1),kind=sums(j=>Number(family(j)===family(i)));
   const size=sums(j=>Number(family(j)===family(i)&&i%3===j%3));
   const semantic=sums(j=>family(j)===family(i)&&i%3===j%3?Math.max(0,matches(i,j)-96):0);
   const out=[groups[i][0],size[0],kind[0],pool[0]];
   for(let col=1;col<=4;col++){
    const smooth=(a,p,w)=>Math.trunc((a[col]*10000+w*p)/(a[0]+w));
    const a=smooth(pool,5000,2),b=kind[0]?smooth(kind,5000,2):a;
    const prob=[smooth(semantic,b,384),smooth(size,b,12),b,a];
    if(col===2)for(let j=0;j<4;j++)prob[j]=Math.min(prior[j],prob[j],out[4+j]);
    if(col===2)prior=prob;
    out.push(...prob);
   }
   return out;
  });
 });
}
export function review(model,x){
 const [[why,guard],residual]=plan(x);
 if(!residual.length)return [[why,guard,0]];
 const u=feature(x[3],x[2][0]===2?residual:x[2]);
 return [[why,guard,u+1],...model[u]];
}
export const serialize=(tag,m)=>'SSGI84 '+tag+'\n'+m.flat().map(v=>v.join(',')).join('\n')+'\n';
