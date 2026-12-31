// Demand and valuation are hypotheses. No investment orders or live transfers.
import {f,usd,annualBase,buffer,rates,products} from '../parity34/economy.mjs';
import {design as service} from '../revenue/replay.mjs';
import design from './design.json' with {type:'json'};
export {design,f,buffer,rates,usd,annualBase};
export const {scenarios,objectives,unit}=design;
export const spot=usd*f.spot,opening=spot*(f.supply+f.legacy+f.pending);
export const compute=products[0][2],outside=products[0][3],increment=service.increment;
export const fees=[...Array.from({length:(design.last-design.first)/design.stepFee+1},(_,i)=>design.first+design.stepFee*i),...design.extraFees].sort((a,b)=>a-b);
export const plans=[];
for(let total=0;total<=design.units;total++)for(let agent=0;agent<=total;agent++)for(const cents of fees){
 plans.push({id:plans.length,cents,agent,engine:total-agent,total});
}
export const reference=plans.find(p=>!p.total&&p.cents===7184);
export const round=x=>Math.sign(x)*Math.floor(Math.abs(x)+.5);
export const params=s=>Object.fromEntries(design.fields.map((k,i)=>[k,s[i+1]]));
export function pressure(v){
 const sold=f.locked*v.sell,bought=f.locked*v.buy;
 const net=sold-bought,depth=(f.supply-f.locked)*v.depth;
 const impact=net>=0?1/(1+net/depth):1-net/depth;
 return {sold,bought,net,depth,impact,usd:spot*net};
}
// Economic growth in the control and exit is identical. The opening unlock is
// an inventory transfer. A transitory imbalance can affect conversion prices.
export function prepare(s){
 const v=params(s);
 if(!design.fields.every(k=>Number.isFinite(v[k])&&v[k]>=0)||v.agentCost<=0||v.depth<=0||
    [v.sell,v.buy,v.fresh,v.agentLoss,v.engineLoss].some(x=>x>1)||v.speed*f.redemption>1)throw Error('Invalid scenario');
 const m=pressure(v);
 const series=[];
 let fade=1,agents=0,arr=0;
 for(let t=0;t<=240;t++){
   series.push({agents,arr,ratio:(1+(m.impact-1)*fade)*(1+v.premium)**(t/240)});
   fade*=design.fade;
   agents=agents*(1-v.agentLoss)+unit/12/v.agentCost;
   arr=arr*(1-v.engineLoss)+unit/12*v.engineYield;
 }
 return {...v,...m,series,red:f.redemption*v.speed,aiUSD:v.ai*usd/12};
}
export const value=(v,p,t)=>opening+v.multiple*(p.agent*v.series[t].agents*design.price*12+p.engine*v.series[t].arr);
export function monthly(v,p,t){
 const a=v.series[t],n=v.base+p.agent*a.agents,rent=p.engine*a.arr/12;
 const revenue=p.cents/100*n,nodes=(annualBase/12+increment*n*compute)*v.node;
 const investment=p.total*unit/12,retire=revenue-nodes-v.aiUSD-investment;
 return {n,rent,revenue,nodes,investment,retire,ai:v.aiUSD,agentGross:n*design.price,addedConversion:rent*v.fresh,
   seller:design.price-compute-outside-design.cost-p.cents/100};
}
// At t=0 no new customers have been acquired. The floor therefore has to
// clear before the first month of growth can take place.
export function simulate(v,p,detail=null){
 if(!v.base||design.price-compute-outside-design.cost-p.cents/100<service.margin-1e-8)return null;
 const fixed=annualBase/12*v.node+v.aiUSD+p.total*unit/12;
 const contribution=p.cents/100-increment*compute*v.node;
 if(v.base*contribution<fixed-1e-7)return null;
 let exit=f.supply,stake=exit,old=f.legacy,unpaid=0,earned=0,last=exit;
 let low=Infinity,worst=Infinity,first,former,liquid,market;
 let removed=0,matched=0,gross=0,ce=0,legacy=0;
 for(let t=0;t<240;t++){
    const a=v.series[t],b=v.series[t+1],n=v.base+p.agent*a.agents;
    const retire=n*contribution-fixed;
    if(retire< -1e-7)return null;
    const extra=p.engine*a.arr/12*v.fresh;
    const cash=f.nonfee*usd+n*compute+extra+retire;
    const left=t===0?f.pending:0;
    const V=value(v,p,t),x=V*a.ratio/(exit+old+left),y=V/(stake+unpaid+old+left);
    const due=old*v.red+left,mint=unpaid*v.red,award=stake*rates[t];
    const burned=f.fee+cash/x,refBurn=f.fee+(cash+v.aiUSD)/y;
    old-=old*v.red;unpaid+=award-mint;earned+=award;
    exit+=due-burned;stake+=due+mint-refBurn;
    low=Math.min(low,exit-f.locked-buffer,stake-f.locked-(earned-unpaid)-buffer);
    if(low<0)return null;
    if(detail){removed+=burned;matched+=refBurn;gross+=p.engine*a.arr/12;ce+=extra;legacy+=due}
    if(t%12!==11)continue;
    const change=exit-last;last=exit;
    if(change>=-1e-6)return null;
    if(t===11)first=change;
    market=value(v,p,t+1);
    liquid=b.ratio*(stake+unpaid+old)/(exit+old);
    former=liquid/(1+earned/f.locked);
    worst=Math.min(worst,liquid,former);
    if(detail)detail.push({year:(t+1)/12,market,exitValue:market*b.ratio,exit,stake,old,unpaid,earned,
      redeemed:earned-unpaid,removed,matched,gross,ce,legacy,change,liquid,former,low,
      agents:v.base+p.agent*b.agents,rent:p.engine*b.arr,exitPrice:market*b.ratio/(exit+old),
      benchmarkPrice:market/(stake+unpaid+old),...{monthly:monthly(v,p,t+1)}});
 }
 if(liquid<1)return null;
 return {id:p.id,value:round(market/opening*1e6),end:round(Math.min(liquid,former)*1e6),
   worst:round(worst*1e6),former:round(former*1e6),liquid:round(liquid*1e6),
   first:round(first),exit:round(exit),space:round(low),parity:Number(former>=1)};
}
export const fields=['id','value','end','worst','former','liquid','first','exit','space','parity'];
export function prefer(a,b,j){
 if(!b)return true;
 const x=plans[a.id],y=plans[b.id];
 if(j===3&&x.total!==y.total)return x.total<y.total;
 const field=['value','end','worst','end'][j];
 if(a[field]!==b[field])return a[field]>b[field];
 if(a.end!==b.end)return a.end>b.end;
 if(a.value!==b.value)return a.value>b.value;
 if(a.worst!==b.worst)return a.worst>b.worst;
 if(x.total!==y.total)return x.total<y.total;
 return x.cents!==y.cents?x.cents<y.cents:a.id<b.id;
}
export function scan(s,all=null){
 const v=prepare(s);
 const picks=Array(4).fill(null);
 let eligible=0,parity=0;
 for(const p of plans){
   const r=simulate(v,p);if(all)all.push(r);
   if(!r)continue;
   eligible++;parity+=r.parity;
   for(let j=0;j<3+r.parity;j++)if(prefer(r,picks[j],j))picks[j]=r;
 }
 return {eligible,parity,picks};
}
export function trace(s,id){
 if(!plans[id])return null;
 const p=plans[id],v=prepare(s),annual=[],result=simulate(v,p,annual);
 return result?{p,v,result,first:monthly(v,p,0),annual,last:annual.at(-1)}:null;
}
// Compare one unchanged allocation to the best available within each core
// scenario. No probability weights or favorable selection of the demand case.
export function search(){
 const all=scenarios.map(()=>[]);
 const grids=scenarios.map((s,i)=>scan(s,all[i]));
 let robust=null,count=0;
 for(const p of plans){
    let score=Infinity,weak=Infinity,ok=true;
    for(const i of design.core){
       const r=all[i][p.id];if(!r){ok=false;break}
       score=Math.min(score,round(1e6*r.value/grids[i].picks[0].value));
       weak=Math.min(weak,r.end);
    }
    if(!ok)continue;
    count++;
    if(!robust||score>robust.score||(score===robust.score&&weak>robust.weak))robust={id:p.id,score,weak};
 }
 return {grids,all,robust,count};
}
