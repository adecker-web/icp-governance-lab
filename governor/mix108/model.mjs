// Integer timing estimates. Lessons start with absolute origin, deadline,
// description category and arrival second plus one (zero means no arrival).
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const sum=v=>v.reduce((a,b)=>a+b,0);
function valid(x){
 if(!Array.isArray(x)||x.length<10||x.length>56||!x.every(nat))return false;
 const [cue,p,q,t,h,n,a,b,missing,...bins]=x;
 return cue<=3&&p<=10000&&q<=10000&&t<43200&&[1666800,1753200].includes(h)&&
  n<=65535&&a+b+missing<=47&&(cue===3||a+b===0)&&(!missing||bins.includes(missing))&&
  bins.every((v,i)=>v>0&&(!i||v<=bins[i-1]))&&sum(bins)===47;
}
function distance(x,row,transport){
 const n=x[5],k=row[3],den=Math.max(1,n,k);
 let a=x.slice(9),b=row.slice(4);
 if(transport){
  const fill=v=>v.flatMap(t=>Array(t).fill(t));
  a=fill(a);b=fill(b);
 }
 let d=0;
 for(let i=0;i<Math.max(a.length,b.length);i++)d+=Math.abs((a[i]??0)-(b[i]??0));
 return [Math.abs(n-k)*(transport?2209:94)+den*d,den];
}
// All products are below 2^53, including for 65,535 components.
const cmp=([a,b],[u,v])=>a*v-u*b;
export function choices(pool,x){
 const [cue,p,,t,h]=x,until=t<21600?86400:108000;
 const atoms=pool.map(r=>{
  const mass=s=>Math.min(7200,Math.max(0,s+3600-r[1]))*h*r[2]*(r[0]===cue?3:1);
  return [mass(until)-mass(t),mass(h)-mass(t)];
 });
 function group(transport,counts){
  const ds=pool.map(r=>distance(x,r,transport)),sorted=ds.slice().sort(cmp);
  return counts.map(k=>{
   let num=(until-t)*7200,den=(h-t)*7200;
   for(let i=0;i<pool.length;i++)if(cmp(ds[i],sorted[k-1])<=0){
    num+=atoms[i][0];den+=atoms[i][1];
   }
   return Number(BigInt(p)*BigInt(num)/BigInt(den));
  });
 }
 return [...group(false,[7,6,8]),...group(true,[7])];
}
const pool=lessons=>lessons.flatMap((r,i)=>r[3]?[[r[2],r[3]-1,2*i>=lessons.length?2:1,r[4],...r.slice(8)]]:[]);
export function fit(lessons){
 if(!lessons.length||lessons.length>52)throw Error('History size');
 const losses=Array.from({length:2},()=>[0,0,0,0,0]);
 for(const r of lessons){
  const [start,h,c,delay,...z]=r;
  if(!r.every(nat)||delay>h-start+1||!valid([c,0,0,0,h-start,...z]))throw Error('Bad lesson');
  if(!delay||!z[0]||z[3]===47)continue;
  const earlier=pool(lessons.filter(v=>v[1]<start));
  if(earlier.length<8)continue;
  for(const j of [0,1]){
   const t=j*21600;
   if(delay<=t)continue;
   const y=delay<=t+86400?10000:0;
   const votes=choices(earlier,[c,10000,0,t,h-start,...z]);
   votes.forEach((v,i)=>losses[j][i]+=(v-y)**2);losses[j][4]++;
  }
 }
 const rows=pool(lessons);
 if(rows.length<8)throw Error('Too few arrivals');
 const meta=losses.map(s=>{
  const l=s.slice(0,4);
  return [...l.map(v=>1+l.filter(t=>t>v).length),...s];
 });
 return [...meta,...rows];
}
export function predict(model,x){
 if(!valid(x))return [0];
 const [c,p,q,t,,size,a,b,missing]=x;
 const w=model[Number(t>=21600)].slice(0,4);
 const ceiling=Math.min(p,q);
 const guard=Number(c===3&&a>0&&b>0),fallback=Number(!size||missing===47);
 const v=choices(model.slice(2),x),raw=Math.floor(sum(v.map((s,i)=>s*w[i]))/sum(w));
 const next=fallback?ceiling:guard?Math.max(ceiling,raw):raw;
 return [1,p,next,raw,guard,Math.floor(sum(v)/4),...v,ceiling,fallback];
}
