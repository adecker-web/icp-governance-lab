// Secondary sensitivity on the matched-fee exit plans. Never changes the trained worker.
import {replay,check,rowAt,monthly,plans,cases,usd} from '../revenue/replay.mjs';
import {csv} from './score.mjs';
export {plans,cases};
export async function prepare(){
 const study=replay();
 await check(study);
 return study;
}
export function compare(study,w,id){
 const row=rowAt(study,w,id);
 const m=monthly(w,plans[id]);
 const funded=row.valid===1&&row.shortfall===0;
 if(row.valid<0)return {...row,funded:false,phantom:null,falseNet:null,fakeDown:null,flipped:false};
 // Stress one specific reporting error. Add the USD equivalent of the two
 // operating payments to retirements, holding every real cash flow unchanged.
 const extra=12*(m.paidNode+m.paidAI)/(m.x*usd);
 const falseNet=row.exitNet1-extra;
 const fakeDown=row.worstYear-extra<0;
 return {...row,funded,phantom:Math.round(extra),falseNet:Math.round(falseNet),fakeDown,
   flipped:funded&&row.exitNet1>=0&&falseNet<0,flipped20:funded&&row.yearsDown!==20&&fakeDown};
}
export function impact(study,w){
 const eligible=plans.map(p=>compare(study,w,p.id)).filter(p=>p.funded);
 const ids=test=>eligible.filter(test).map(r=>r.id);
 const full=r=>r.yearsDown===20&&r.liquid20>=1e6;
 return {world:cases[w][0],funded:eligible.length,down1:ids(r=>r.exitNet1<0).length,
   falseDeflation:ids(r=>r.flipped),down20:ids(r=>r.yearsDown===20).length,
   falseEveryYear:ids(r=>r.flipped20),floor95:ids(r=>full(r)&&r.staker20>=950000),
   parity:ids(r=>full(r)&&r.staker20>=1e6)};
}
export function exportPlans(study){
 const cols=['id','fee','route','valid','funded','paidNode','paidAI','retired','exitNet1','phantom','falseNet','flipped','yearsDown','flipped20','liquid20','staker20'];
 return csv([['World','Service','Fee USD','Use of surplus','Seller fit code','Funded','Node USD','AI USD','Retired USD','Net ICP year 1','Spurious burn ICP','Misreported net ICP','False year 1 deflation','Actual years down','False 20 years down','Liquid ppm','Former staker ppm'],
 ...cases.flatMap(([label],w)=>plans.map(p=>{
   const r=compare(study,w,p.id);
   return [label,['Spending controls','Job delivery','Quote checks'][r.product],r.fee,r.route?'Retire':'Reserve',r.valid,r.funded,
    ...cols.slice(5).map(k=>r.valid<0?'':r[k])];
 }))]);
}
