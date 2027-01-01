export const methods=['adoption93','raw94','guarded94','blend','calibrated'];
export const limits=[2,10000,10000,10000,10000,127,52];
const valid=(r,b)=>Array.isArray(r)&&r.length===b.length&&b.every((n,i)=>Number.isSafeInteger(r[i])&&r[i]>=0&&r[i]<=n);
export function fit(rows){
 if(rows.length>52)throw Error('Excess training cases');
 let last=0;
 return rows.map(row=>{
  if(!valid(row,[1e9,1,2,10000,10000,52,1])||row[0]<=last)throw Error('Training row');
  const [id,epoch,f,p,c,n,y]=row;last=id;
  const a=y*10000;
  return [f,p,c,n,1+2*epoch,a,(a-p)**2,(a-c)**2];
 });
}
export const mix=(p,c,w)=>Math.floor(((10000-w)*p+w*c)/10000);
export function soften(a,n,width){
 return Math.floor(Math.floor(a*n/(n+2))*(10000-width)/10000);
}
export function forecast(m,x){
 if(!valid(x,limits))return [[0]];
 const [f,p,c,lo,hi,flags,n]=x;
 const width=hi-lo;
 const cross=lo<5000&&hi>=5000;
 const soft=16*Number(n<5)+32*Number(cross)+64*Number(width>2000);
 if(lo>c||c>hi||(flags&112)!==soft)return [[0]];
 const conflict=(p<5000)!==(c<5000);
 const diag=Number(conflict)+2*Number(cross)+4*Number(n<5)+8*Number(width>2000);
 let a=1250000000,b=a,mass=0,used=0;
 const ks=m.map(([family,prior,raw,near,k,,lossP,lossC])=>{
  const d=Math.abs(c-raw)+Math.abs((c-p)-(raw-prior))+1500*Number(f!==family)+Math.min(1000,100*Math.abs(n-near));
  const weight=k*Math.floor(Math.max(0,10000-d)**2/4000000);
  a+=weight*lossP;b+=weight*lossC;mass+=weight;
  if(weight)used++;
  return weight;
 });
 const hold=(flags&15)+16*Number(!n)+32*Number(!mass);
 const share=Math.floor(10000*a/(a+b));
 const w=hold?0:soften(share,n,width),blend=mix(p,c,w);
 const residual=m.reduce((total,r,i)=>total+ks[i]*(r[5]-mix(r[1],r[2],w)),0);
 const size=Math.min(2000,Math.floor(Math.abs(residual)/(mass+100)));
 const change=hold?0:soften(size,n,width);
 const prob=Math.max(0,Math.min(10000,blend+(residual<0?-change:change)));
 return [[1,w,blend,prob,hold,diag],[share,used,mass,change,Number(residual<0)]];
}
export const serial=(tag,m)=>'SSGI95 '+tag+'\n'+m.map(x=>x.join(',')+'\n').join('');
export const blocked=['Source incomplete','Predecessor unknown','Target outside panel','Target unresolved','No close examples','No comparable errors'];
export const warnings=['Estimates disagree at 50%','Sensitivity range crosses 50%','Few close examples','Wide sensitivity range'];
export const explain=(mask,names)=>names.filter((_,i)=>mask&(1<<i));
