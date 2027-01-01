export const daily=['frozen88','stat89','age90','adaptive90','guarded91','family','intent'];
export const delayed=['restart89','family','intent'];
export const age=d=>d<=4?d:d<=6?5:6;
export const query=(r,d)=>[d,r.family,...r.days[d]];
export const codes=Array.from({length:18},(_,i)=>[Math.floor(i/6),Math.floor(i/3)%2,i%3]);
export const code=([peer,repeat,request])=>6*peer+3*repeat+request;
const indices=(t,f,c,r,a)=>{
 const b=t*85,h=3*f+c,u=2*h+r;
 return [b,b+1+f,b+4+h,b+13+u,b+31+3*u+a];
};
export function fit(examples){
 const m=Array.from({length:680},()=>[0,0]);
 for(const [t,f,c,r,a,y] of examples){
  if(![t,f,c,r,a,y].every((v,i)=>Number.isInteger(v)&&v>=0&&v<=[7,2,2,1,2,1][i]))throw Error('invalid training example');
  for(const j of indices(t,f,c,r,a)){m[j][0]+=y;m[j][1]++}
 }
 return m;
}
export function estimate(m,t,f,c,r,a,base){
 const rates=[],support=[];
 let p=5000;
 for(const [i,j] of indices(t,f,c,r,a).entries()){
  const [yes,n]=m[j],k=[2,4,6,6,4][i];
  p=Math.floor((yes*10000+k*p)/(n+k));rates.push(p);support.push(n);
 }
 const blend=x=>Math.floor((base+2*x)/3);
 return [[base,blend(rates[1]),blend(rates[4])],support,rates];
}
export function forecast(m,x){
 const limits=[20,2,4,2,1,2,10000,10001];
 if(!Array.isArray(x)||x.length!==8||x.some((v,i)=>!Number.isInteger(v)||v<0||v>limits[i]))return [[0]];
 const [d,f,s,c,r,a,p,q]=x;
 if(q<=10000&&(s!==1||d<1||d>2))return [[0]];
 const meta=[1,s,age(d),c,r,a];
 if(s>=2)return [meta,[p,p,p],[],[]];
 const out=[meta,...estimate(m,age(d),f,c,r,a,p)];
 return q===10001?out:out.concat(estimate(m,7,f,c,r,a,q));
}
export const serial=(tag,m)=>'SSGI92 '+tag+'\n'+m.map(x=>x.join(',')+'\n').join('');
