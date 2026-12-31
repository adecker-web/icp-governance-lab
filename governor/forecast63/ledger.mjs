import manifest from './manifest.json' with {type:'json'};
import {DAY,horizons,unit,context,predict,qualifies,bin,probability,topics,scores} from './kernel.mjs';
const check=(ok,s)=>{if(!ok)throw Error('Forecast ledger · '+s)};
export const slot=t=>Math.floor((t-68400)/DAY);
export const stamp=t=>new Date(t*1000).toISOString().slice(0,19).replace('T',' ')+' UTC';
export function bound(raw,broad){
 let a=0,b=0,prev=0;
 return raw.slice(0,5).map((v,i)=>{
  a+=v;b+=broad[i];const upper=Math.min(a,b),part=upper-prev;prev=upper;return part;
 });
}
export function parseLedger(wire){
 check(typeof wire==='string'&&wire.length<=1500000&&wire.endsWith('\n'),'invalid body');
 const [header,...lines]=wire.slice(0,-1).split('\n');
 const [version,model,d,...extra]=header.split(' '),origin=Number(d);
 check(version==='SSGI63'&&model===manifest.model&&!extra.length&&Number.isSafeInteger(origin)&&origin>0,'unrecognized model');
 const rows=[],updates=[],counts=[0,0],gaps=[],index=new Map();
 let prevTime=0,day=0;
 for(const line of lines){
  check(/^\d+(,\d+)*$/.test(line),'bad line');
  const r=line.split(',').map(Number);
  check(r.every(Number.isSafeInteger)&&r.join(',')===line,'invalid number');
  if(r[0]===3){
   check(r.length===3&&r[1]>=prevTime&&r[2]<=r[1],'invalid coverage notice');
   gaps.push({seen:r[1],last:r[2]});prevTime=r[1];continue;
  }
  const [,period,k]=r;
  check(period>=origin&&period<origin+90&&(k===0||k===1),'invalid date or target');
  const key=period*2+k;
  if(r[0]===1){
   const [,,,issued,id,topic,filed,prior,at,n,...all]=r;
   check(r.length===35&&!index.has(key)&&k===rows.length%2&&slot(issued)===period&&issued>=prevTime,'issue order');
   check(prior>0&&id>=prior&&issued>=filed&&filed>=at&&at>0&&topic!==1&&n===counts[k],'future or missing feature');
   const pair=rows.at(-1);
   if(!k)check(period>day&&id===prior&&filed===at,'bad public context');
   else check(day===period&&pair.issued===issued&&pair.id===id&&pair.topic===topic&&pair.filed===filed,'bad pair');
   const x=context(k,issued,at,topic);
   const raw=predict(x,updates),probs=all.slice(20);
   check([...raw,...bound(raw,k?pair.raw:raw)].join()===all.join(),'model or update mismatch');
   check(probs.reduce((a,b)=>a+b,0)===unit,'invalid mass');
   const entry={period,k,issued,id,topic,filed,prior,at,n,x,raw,probs,outcomes:[]};
   rows.push(entry);index.set(key,entry);prevTime=issued;day=period;
  }else{
   const [,,,h,seen,value,id,time,topic]=r;
   const item=index.get(key);
   check(r[0]===2&&r.length===9&&item&&h===item.outcomes.length&&h<4&&value<=2,'invalid resolution');
   check(seen>=prevTime&&seen>=item.issued+horizons[h]+600,'early settlement');
   const first=item.outcomes.find(q=>q.value===1);
   if(value===1){
    check(id>item.id&&qualifies(k,topic)&&time>item.issued&&time<=item.issued+horizons[h],'invalid evidence');
    if(first)check(first.id===id&&first.time===time&&first.topic===topic,'changed event');
    else if(h)check(time>item.issued+horizons[h-1],'late contradiction');
   }else check(!first&&!id&&!time&&!topic,'nonempty negative');
   if(item.outcomes.some(z=>z.value===2))check(value===2,'reopened invalid window');
   if(value===2)check(gaps.some(g=>g.seen>=item.issued&&g.seen<=seen),'unexplained void');
   item.outcomes.push({h,seen,value,id,time,topic});prevTime=seen;
   if(h===3&&value<2){
    updates.push([...item.x,value?bin(time-item.issued):4]);
    counts[k]++;
   }
  }
 }
 check(rows.length%2===0,'unpaired forecast');
 return {origin,rows,gaps,counts,lastEntry:prevTime};
}
export function liveScores(rows){
 return scores(rows.map(r=>({...r,probs:[...r.probs,...r.raw.slice(5)]})));
}
export function csv(rows){
 const result=['issue_utc,target,hours,deadline_utc,probability,raw_probability,historical_baseline,settlement_utc,observed,proposal_id,filing_utc,brier,model'];
 const iso=t=>new Date(t*1000).toISOString();
 for(const row of rows)for(const [i,h] of horizons.entries()){
  const z=row.outcomes[i],p=probability(row.probs,i);
  result.push([iso(row.issued),topics[row.k],h/3600,iso(row.issued+h),p,probability(row.raw,i),
    probability(row.raw,i,1),z?iso(z.seen):'',!z?'pending':z.value===2?'void':z.value,z?.id||'',
    z?.time?iso(z.time):'',z&&z.value<2?(p-z.value)**2:'',manifest.model].join(','));
 }
 return result.join('\n')+'\n';
}

export function schedule(r){
 const deadlines=horizons.map((d,i)=>({until:r.issued+d,p:probability(r.probs,i),
  baseline:probability(r.raw,i,1),observed:r.outcomes[i]?.value??null}));
 const i=deadlines.findIndex(a=>a.p>=.5);
 return {target:topics[r.k],issued:r.issued,throughId:r.id,updates:r.n,deadlines,
  medianHours:i<0?[168,null]:[i?horizons[i-1]/3600:0,horizons[i]/3600]};
}
