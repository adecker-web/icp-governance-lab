// Release-level calibration from mature live records only. Keep the active arm frozen.
// One earliest mature stage per version avoids multiplying a single release by its stages.
export function learn(rows,cut){
 const groups=new Map(),releases=new Map();
 for(const r of rows.filter(x=>x.ready&&!x.example).slice().sort((a,b)=>a.filed-b.filed||Number(a.id)-Number(b.id))){
   if(!r.cert||r.cert>=cut||!r.decision||r.decision>=cut||![0,1].includes(r.y))throw Error('Unverified training sample');
   if(releases.has(r.version))continue;
   releases.set(r.version,r.id);
   const bin=r.action;
   const g=groups.get(bin)||{label:bin,n:0,events:0,priorBP:0,ids:[]};
   g.n++;g.events+=r.y;g.priorBP+=r.prob[5];g.ids.push(r.id);
   groups.set(bin,g);
 }
 const bins=Array.from(groups.values(),g=>{
   const prior=g.priorBP/g.n;
   return {...g,priorBP:Math.round(prior),candidateBP:Math.round((prior*20+g.events*10000)/(20+g.n))};
 });
 return {asOf:cut,releaseCount:releases.size,bins,applied:false};
}
