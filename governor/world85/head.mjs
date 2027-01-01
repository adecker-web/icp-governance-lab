import {prompt} from '../replan83/prompts.mjs';
export const cutoff=Date.parse('2026-05-01T00:00:00Z')/1000;
export const token=(f,n,r)=>6*(f[0]===1?0:prompt(f)-5)+2*(n<=7?0:n<=19?1:2)+r;
export const methods=['Gen 2','Size and activity','Action rate','Pooled rate'];
export const targets=['Either field','Other field'];
export const serial=(tag,m)=>'SSGI85 '+tag+'\n'+m.map(r=>r.join(',')).join('\n')+'\n';
export function fit(rows,features){
 const tokens=[0,6,7,8,9].map(i=>features[i]);
 if(tokens.some(v=>!/^[01]{128}$/.test(v)))throw Error('Bad input features');
 const counts=Array.from({length:30},()=>[0,0,0]);
 for(const [u,y,z] of rows){
  if(!Number.isInteger(u)||!counts[u]||![0,1].includes(y)||![0,1].includes(z)||y<z)throw Error('Invalid training record');
  const c=counts[u];c[0]++;c[1]+=y;c[2]+=z;
 }
 const field=i=>i<6,vector=i=>tokens[Math.floor(i/6)];
 return counts.map((g,i)=>{
  const sums=fn=>counts.reduce((s,c,j)=>c.map((v,k)=>s[k]+fn(j)*v),[0,0,0]);
  const pool=sums(()=>1),action=sums(j=>Number(field(i)===field(j)));
  const cell=j=>field(i)===field(j)&&i%6===j%6;
  const band=sums(j=>Number(cell(j))),text=sums(j=>cell(j)?Math.max(0,[...vector(i)].filter((v,k)=>v===vector(j)[k]).length-96):0);
  const rates=k=>{
   const smooth=(a,p,w)=>Math.floor((a[k]*10000+p*w)/(a[0]+w));
   const a=smooth(pool,5000,2),b=action[0]?smooth(action,5000,2):a;
   return [smooth(text,b,384),smooth(band,b,12),b,a];
  };
  return [g[0],band[0],action[0],pool[0],...rates(1),...rates(2)];
 });
}
