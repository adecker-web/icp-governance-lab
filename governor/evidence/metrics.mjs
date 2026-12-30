// A historical rate, B independently signed Phase 9, C registry checks, D registry plus language.
export const labels=['Historical rate','Phase 9','Registry checks','Registry + LLM'];
export const thresholds=[500,400];
export const bp=x=>x?(Number(x)/100).toFixed(2)+'%':'—';
export const num=x=>x==null?'—':Number(x).toFixed(8);
export const risk=(p,s)=>!p?0:Math.min(9999,p+(s.stance===1&&s.margin>=20?500:
  s.stance!==0||s.risk!==0||s.check!==0||s.margin<20?50:0));
export function metrics(rows,key='failure'){
 const xs=rows.filter(r=>r[key]?.ready);
 const edge=thresholds[Number(key==='reversal')];
 const results=labels.map((label,i)=>{
  let loss=0,alerts=0,hit=0,total=0,avg=0;
  const bins=[0,100,edge,10000].slice(1).map(top=>({top,n:0,sum:0,events:0}));
  for(const r of xs){
   const {prob,y}=r[key],p=prob[i];
   if(prob.length!==4||!Number.isInteger(p)||p<=0||p>=10000||![0,1].includes(y))throw Error('Incomplete matched forecast');
   const bin=bins.find(b=>p<b.top);
   bin.n++;bin.sum+=p;bin.events+=y;
   loss+=(p/10000-y)**2;
   total+=y;avg+=p;
   if(p>=edge){alerts++;hit+=y}
  }
  const n=xs.length;
  return {label,n,events:total,average:n?avg/n:null,brier:n?Number((loss/n).toFixed(8)):null,
   alerts,hit,missed:total-hit,falseAlarms:alerts-hit,precision:alerts?hit/alerts:null,
   recall:total?hit/total:null,bins};
 });
 const changed=xs.filter(x=>x[key].prob[2]!==x[key].prob[3]);
 const helped=changed.filter(x=>Math.abs(x[key].prob[3]/1e4-x[key].y)<Math.abs(x[key].prob[2]/1e4-x[key].y));
 return {n:xs.length,edge,results,changes:changed.length,helped:helped.length,hurt:changed.length-helped.length,
   incidents:new Set(xs.filter(x=>x[key].y).map(x=>x[key].incident||x.id)).size};
}
export function summarize(rows){
 return {failure:metrics(rows),reversal:metrics(rows,'reversal')};
}
