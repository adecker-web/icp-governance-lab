// An offline estimate for a future study. Freeze both the council and risk
// calculation in this experiment. Count at most one mature outcome per release.
export function learn(rows,cut){
 const releases=new Set(),bins=new Map();
 const mature=rows.filter(x=>x.ready&&!x.example).sort((a,b)=>a.filed-b.filed||Number(a.id)-Number(b.id));
 for(const r of mature){
   if(!r.reviewed||r.reviewed>=cut||!r.decision||r.decision>=cut||!r.council?.cert||!r.stateful?.cert||!r.adaptive?.cert||!r.lab?.cert||
     ![0,1].includes(r.y))throw Error('Unverified outcome');
   if(releases.has(r.version))continue;
   releases.add(r.version);
   const label=r.standard?'Standard difference':(r.council.flags||r.council.control)?'Sequence difference':'No difference';
   const bin=bins.get(label)??{label,ids:[],events:0,prior:0};
   bin.ids.push(r.id);bin.events+=r.y;bin.prior+=r.prob[9];bins.set(label,bin);
 }
 return {asOf:cut,applied:false,releases:releases.size,bins:[...bins.values()].map(({prior,ids,...b})=>({
   ...b,ids,meanBP:Math.round(prior/ids.length),candidateBP:Math.round((20*prior/ids.length+b.events*10000)/(20+ids.length))
 }))};
}
