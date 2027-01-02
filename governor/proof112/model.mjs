import {predict as prior} from '../counsel111/model.mjs';
const side=p=>p>=5000;
export function decide(p,q,status,l,r,rev,total){
 const median=Math.floor((l+r)/2);
 const stop=side(median)!==side(p)&&(side(q)===side(p)||10*rev<9*total);
 return [status>=4?p:stop?(side(p)?5000:4999):median,Number(stop)];
}
export function predict(model,x,total=1272){
 const a=prior(model,x,total);
 if(!a[0])return [0];
 const [,,last,p,status,q,,median,,rev,n]=a;
 const at=i=>{
  let below=0;
  for(let j=15;j<x.length;j+=2){
   if(below+x[j+1]>=i)return [x[j],below,n-below-x[j+1]];
   below+=x[j+1];
  }
 };
 const [l,bl,al]=at(Math.ceil(n/2)),[r,br,ar]=at(Math.floor(n/2)+1);
 if(l>r||Math.floor((l+r)/2)!==median||2*bl>=n||2*ar>=n||2*al>n||2*br>n)return [0];
 const [result,veto]=decide(p,q,status,l,r,rev,n);
 return [1,a[1],result,p,status,last,q,l,r,rev,n,a[11],veto,bl,al,br,ar];
}
