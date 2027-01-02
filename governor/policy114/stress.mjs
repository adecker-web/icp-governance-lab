// Compare like units within a scenario. Scores are higher-is-better. Each
// option is judged against the best available rival under the SAME conditions.
export const rates=[0,5,10];
export const realization=[100,50,125];
export function shock(i){
 return [realization[Math.floor(i/4)],i%4<2?100:150,i%2];
}
export function witness(i){
 return [rates[Math.floor(i/144)],shock(Math.floor(i/12)%12),shock(i%12)];
}
export const nominal=144;
export function stress(x){
 if(!Array.isArray(x)||x.length!==12||x.some(v=>!Number.isSafeInteger(v)||v<0||v>1e9)||
    !x[0]||x[0]>20||!x[1]||x[1]>20)return [];
 const years=Math.min(x[0],x[1]);
 // Annual forgone value is a real cost. Transfer principal is recorded in
 // x[10:12] for transparency and cannot raise or lower network surplus.
 const rows=[];
 for(const rate of rates){
  let base=1n,denom=1n,ann=0n,first=0n;
  const q=BigInt(100+rate);
  for(let y=1;y<=years;y++){
   base*=100n;denom*=q;ann=ann*q+base;
   first=y===1?100n:first*q;
  }
  const values=offset=>Array.from({length:12},(_,j)=>{
   const [b,c,delay]=shock(j).map(BigInt);
   const [up,annual,benefit,lost]=x.slice(offset,offset+4).map(BigInt);
   const value=benefit*b*(ann-delay*first)-(annual*c+lost*100n)*ann-up*c*denom;
   const cents=Number(value/denom);
   if(!Number.isSafeInteger(cents))throw Error('Out of range');
   return cents;
  });
  const A=values(2),B=values(6);
  for(const a of A)for(const b of B)rows.push([0,a,b]);
 }
 return rows;
}
export function critique(rows,base){
 if(!rows.length||!Number.isInteger(base)||!rows[base])return [];
 const v=rows[base],n=v.length;
 if(n<2||n>4||rows.some(r=>r.length!==n||r.some(x=>!Number.isSafeInteger(x)||Math.abs(x)>4.5e15)))return [];
 const wins=Array(n).fill(0),regret=Array(n).fill(0),worst=Array(n).fill(Infinity),where=Array(n).fill(-1),against=Array(n);
 for(const [i,r] of rows.entries()){
  for(let a=0;a<n;a++){
   let other=a?0:1;
   for(let j=0;j<n;j++)if(j!==a&&r[j]>r[other])other=j;
   const lead=r[a]-r[other];
   if(lead>0)wins[a]++;
   if(lead<worst[a]){worst[a]=lead;where[a]=i;against[a]=other}
   regret[a]=Math.max(regret[a],-lead);
  }
 }
 const unique=values=>{
  const m=Math.max(...values);
  return values.filter(v=>v===m).length===1?values.indexOf(m):-1;
 };
 const pick=unique(v),firm=wins.indexOf(rows.length),hedge=unique(regret.map(x=>-x));
 // Header followed by one row per alternative. -1 denotes no unique choice.
 return [[pick,firm,hedge,rows.length],...v.map((s,a)=>[s,wins[a],regret[a],worst[a],where[a],against[a]])];
}
export const assess=x=>critique(stress(x),nominal);
