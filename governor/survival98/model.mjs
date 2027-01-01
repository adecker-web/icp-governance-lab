// Frequencies in the joint history of first subject and first related transitions.
// Times are seconds from the delayed forecast. Bin 7 denotes no event by close.
export const names=['waiting','clock','category','race'];
export const hour=3600,unit=1000000;
export const marks=[0,6,12,24,48,72].map(h=>hour*h);
export const end=d=>(24*(21-d)+7)*hour;
export const knots=d=>[0,6,12,24,36,48,72].map(h=>h*hour).concat(end(d));
export const schedule=d=>[0,6*hour,12*hour,...Array.from({length:20-d},(_,i)=>(i+1)*86400),end(d)];
const valid=(x,b)=>Array.isArray(x)&&x.length===b.length&&b.every((v,i)=>Number.isSafeInteger(x[i])&&x[i]>=0&&x[i]<=v);
export function fit(rows){
 if(!rows.length||rows.length>52)throw Error('Training size');
 const counts=new Map();let prev=0;
 for(const row of rows){
  if(!valid(row,[1e9,3,1,7,7,2]))throw Error('Invalid training row');
  const [id,c,l,a,b,first]=row;
  if(id<=prev||(!l&&b<7)||!(first===0?a===7&&b===7:first===1?a<=b&&a<7:b<=a&&b<7))
   throw Error('Invalid order or cause');
  prev=id;
  const key=[c,l,a,b,first],code=key.join('/');
  const v=counts.get(code)??[...key,0];v[5]++;counts.set(code,v);
 }
 return [...counts.values()];
}
export const serial=(tag,m)=>'SSGI98 '+tag+'\n'+m.map(r=>r.join(',')+'\n').join('');
const frac=(i,t,k)=>i===7||t<=k[i]?0:t>=k[i+1]?unit:Math.floor(unit*(t-k[i])/(k[i+1]-k[i]));
const ratio=(a,b)=>b?Number(10000n*BigInt(a)/BigInt(b)):0;
function interval(hist,k,n){
 return [1,5,9].map(q=>{
  let need=q*n;
  for(let i=0;i<7;i++){
   if(need<=10*hist[i])return k[i]+Math.ceil(need*(k[i+1]-k[i])/(10*hist[i]));
   need-=10*hist[i];
  }
  throw Error('Incomplete timing histogram');
 });
}
export const limits=[10000,4,2,1,487*hour,1];
export function forecast(model,x){
 if(!valid(x,limits))return [[0]];
 const [p,c,d,linked,t,seen]=x;
 if(d<1||t>end(d)||(seen&&(!linked||t===0))||(linked&&c===4))return [[0]];
 const k=knots(d),stop=Math.min(t+24*hour,k[7]);
 const total=[0,0],open=[0,0],first=[0,0],peer=[0,0],hist=Array(7).fill(0);
 let next=0;
 function add(a,b,cause,w){
  const y=Number(a<7);
  const h=frac(a,t,k),g=frac(b,t,k);
  const lo=seen?h:Math.max(h,g),hi=seen?g:unit;
  total[y]+=w;
  open[y]+=w*Math.max(0,hi-lo);
  next+=w*Math.max(0,Math.min(hi,frac(a,stop,k))-lo);
  if(y)hist[a]+=w;
  if(cause===1)first[y]+=w*h;
  if(cause===2)peer[y]+=w*g;
 }
 for(const [code,l,a,b,f,n] of model){
  if(linked&&!l)continue;
  add(a,linked?b:7,linked?f:Number(a<7),code===c?2*n:n);
 }
 add(6,7,1,1);add(7,7,0,1);
 if(linked){add(6,0,2,1);add(7,0,2,1)}
 const active=p*total[0],inactive=(10000-p)*total[1];
 const mass=v=>active*v[1]+inactive*v[0];
 const den=mass(total)*unit;
 const a=ratio(mass(first),den),b=ratio(mass(peer),den);
 return [[1,ratio(active*open[1],mass(open)),ratio(active*next,mass(open))],
         [a,b,10000-a-b],interval(hist,k,total[1])];
}
export const baseRate=m=>Math.floor(10000*m.reduce((n,r)=>n+(r[2]<7?r[5]:0),0)/m.reduce((n,r)=>n+r[5],0));
export function queries(m,[p,c,d,l],t,seen){
 return [[baseRate(m),4,d,0,t,0],[p,4,d,0,t,0],[p,c,d,0,t,0],[p,c,d,l,t,seen]];
}
