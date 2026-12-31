import spec from './model.json' with {type:'json'};
export const DAY=86400,unit=1_000_000,horizons=[21600,86400,259200,604800];
export const topics=['Any public proposal','Canister management'];
export const variants=['Adaptive + language','Historical average','Frozen + language','Adaptive time only'];
export const qualifies=(k,topic)=>topic!==1&&(k===0||topic===8||topic===17);
export const bin=dt=>horizons.filter(h=>dt>h).length;
export function context(k,t,last,topic){
 if(!(last>0&&t>=last&&topic>=0&&[0,1].includes(k)))throw Error('Invalid context');
 return [k,Number([0,6].includes((Math.floor(t/DAY)+4)%7)),Math.min(bin(t-last),3),topic<19?topic:0];
}
export function masses(counts){
 if(counts.length!==5||counts.some(n=>!Number.isSafeInteger(n)||n<=0))throw Error('Invalid histogram');
 const n=counts.reduce((a,b)=>a+b,0);
 let sum=0,lo=0;
 return counts.map(v=>{
  sum+=v;
  const hi=Math.floor(unit*sum/n),part=hi-lo;lo=hi;return part;
 });
}
export function predict(x,added=[]){
 const [kind,weekday,gap,topic]=x;
 const a=Array(5).fill(12),p=Array(5).fill(1),f=a.slice(),c=a.slice();
 function add(rows,recent){
  for(const [k,w,g,s,b] of rows){
   if(k!==kind)continue;
   const dist=Math.abs(gap-g);
   const t=(weekday===w?2:1)*(dist===0?4:dist===1?2:1);
   const weight=t*spec.similarity[k][19*topic+s];
   if(!recent){p[b]++;f[b]+=weight;}
   a[b]+=weight*(recent?2:1);
   c[b]+=t*3*(recent?2:1);
  }
 }
 add(spec.examples,false);add(added,true);
 return [a,p,f,c].flatMap(masses);
}
export function probability(row,h,arm=0){
 const m=row.slice(arm*5,arm*5+5);
 if(!Number.isInteger(h)||h<0||h>3||m.length!==5||m.reduce((n,x)=>n+x,0)!==unit||
    m.some(v=>!Number.isSafeInteger(v)||v<0))throw Error('Invalid probability');
 return m.slice(0,h+1).reduce((n,x)=>n+x,0)/unit;
}
export function median(row){
 const j=horizons.findIndex((_,i)=>probability(row,i)>=0.5);
 return ['Within 6 hours','6–24 hours','1–3 days','3–7 days','Beyond 7 days'][j<0?4:j];
}
// Each result is a binary answer to a specific horizon. Voids never count.
export function scores(entries){
 return topics.map((_,kind)=>{
  const rows=entries.filter(e=>e.k===kind);
  return variants.map((_,arm)=>{
   const calibration=Array.from({length:5},()=>({n:0,sum:0,hits:0}));
   const times=horizons.map((_,i)=>{
    let loss=0,n=0,hits=0,sum=0;
    for(const r of rows){
     const y=r.outcomes[i]?.value;
     if(y!==0&&y!==1)continue;
     const p=probability(r.probs,i,arm);
     const b=calibration[Math.min(4,Math.floor(5*p))];
     n++;hits+=y;sum+=p;loss+=(y-p)**2;b.n++;b.sum+=p;b.hits+=y;
    }
    return {n,hits,mean:n?sum/n:null,brier:n?loss/n:null};
   });
   return {times,calibration,mean:times.every(t=>t.n)?times.reduce((a,b)=>a+b.brier,0)/4:null};
  });
 });
}
