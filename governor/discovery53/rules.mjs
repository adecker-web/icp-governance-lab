// Candidate formulas use whole numbers. This exact search never chooses a
// learned formula. It has no dependency on the decoder or any trained weights.
import design from './design.json' with {type:'json'};
export const X=design;
export const dot=(a,b)=>a.reduce((s,x,j)=>s+x*b[j],0);
export const ask=(c,rows=X)=>rows.map(x=>dot(x,c));
export const same=(x,y)=>Array.isArray(x)&&Array.isArray(y)&&x.length===y.length&&Array.from(x).every((v,i)=>v===y[i]);
export const mismatch=(a,b)=>a.reduce((n,v,i)=>n+Number(v!==null&&v!==b[i]),0);
export const within=c=>Array.isArray(c)&&c.length===4&&Array.from(c).every(x=>Number.isInteger(x)&&Math.abs(x)<=4);
export const observations=y=>Array.isArray(y)&&y.length===6&&Array.from(y).every(x=>x===null||Number.isInteger(x)&&Math.abs(x)<=99999);
const minor=(a,i,j)=>a.filter((_,r)=>r!==i).map(row=>row.filter((_,c)=>c!==j));
export function det(a){
 if(a.length===1)return a[0][0];
 return a[0].reduce((s,x,j)=>s+(j%2?-1:1)*x*det(minor(a,0,j)),0);
}
export const ids=[0,1,2,3,4,5];
export const systems=ids.flatMap(i=>ids.filter(j=>i<j).map(j=>{
 const keep=ids.filter(k=>k!==i&&k!==j);
 const a=keep.map(k=>X[k]),d=det(a);
 if(!d)throw Error('Singular experiment');
 const adj=a.map((_,r)=>a.map((_,c)=>((r+c)%2?-1:1)*det(minor(a,c,r))));
 return {keep,adj,d};
}));
export function candidates(y){
 if(!observations(y))throw Error('Bad report');
 if(y.filter(v=>v!==null).length<5)return [];
 const answers=[];
 for(const {keep,adj,d} of systems){
  const h=keep.map(j=>y[j]);
  if(h.includes(null))continue;
  const c=adj.map(a=>dot(a,h)/d||0);
  if(within(c)&&mismatch(y,ask(c))<=1&&!answers.some(x=>same(x,c)))answers.push(c);
 }
 return answers;
}
export const ruleNames=['Equal to','At most','At least'];
export const actions=['Proceed','Hold','Defer'];
export function valid(t,amount,limit){
 return t===0?amount===limit:t===1?amount<=limit:amount>=limit;
}
export function execute(c,t,x,q){
 if(!c||!within(c)||!Number.isInteger(t)||t<0||t>2||
    !Array.isArray(x)||x.length!==4||!Array.from(x).every(v=>Number.isInteger(v)&&Math.abs(v)<=99999)||
    !Number.isInteger(q)||Math.abs(q)>1999999)return 2;
 return valid(t,q,dot(c,x))?0:1;
}
export function verify(model,t,certified,mandate,x,q){
 if(!Array.isArray(certified)||certified.length!==1||!same(model,certified[0])||mandate!==t)return 2;
 return execute(certified[0],mandate,x,q);
}
export function domain(lo=-4,hi=4){
 const c=[];
 for(let a=lo;a<=hi;a++)for(let b=lo;b<=hi;b++)
  for(let d=lo;d<=hi;d++)for(let e=lo;e<=hi;e++)c.push([a,b,d,e]);
 return c;
}
