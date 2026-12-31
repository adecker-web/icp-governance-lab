// All monetary inputs are hypothetical study USD. Both paths fund identical campaigns.
import {f,usd,spot,opening,annualBase,compute,increment,buffer,rates,trace as earlier,scenarios as prior} from '../valuation35/economy.mjs';
import design from './design.json' with {type:'json'};
export {design,f,usd,spot,opening,annualBase,compute,increment,buffer,rates};
export const {worlds,objectives,unit,target}=design;
export const anchor=earlier(prior[0],1518);
export const floor=anchor.last.exitPrice/anchor.last.former;
export const plans=[];
for(let total=0;total<=design.steps;total++)for(let agent=0;agent<=total;agent++)
 plans.push({id:plans.length,agent,cloud:total-agent,total});
export const params=w=>Object.fromEntries(design.fields.map((k,i)=>[k,w[i+1]]));
export const vector=values=>['Custom',...design.fields.map(k=>values[k]??params(worlds[2])[k])];
export function prepare(w){
 const v=params(w);
 const {unique,bp,cost,yieldCloud,fresh,multiple,ramp,sell,bids,spread}=v;
 if(!Object.values(v).every(Number.isFinite)||[unique,sell,bids,fresh].some(k=>k<0||k>1)||
   cost<300||yieldCloud<0||yieldCloud>5||multiple<0||multiple>10||ramp<=0||spread<=0||bp/10000>=spread)throw Error('Invalid scenario');
 const net=f.locked*sell-f.locked*bids,depth=.25*(f.supply-f.locked);
 const impact=net>=0?1/(1+net/depth):1-net/depth;
 const series=[];
 let n=0,r=0,a=0,c=0,fade=1;
 for(let t=0;t<=240;t++){
   const cut=bp/10000*Math.min(t/ramp,1);
   series.push({n:49000+n,r,a,c,common:opening+5*(n*1200+r),risk:opening*cut/(spread-cut),shock:1+(impact-1)*fade});
   n=n*.985+3000000/12/1500;r=r*.982+500000/12*1.5;
   a=a*.985+unit/12/cost;c=c*.982+unit/12*yieldCloud;fade*=.9;
 }
 return {...v,net,impact,series};
}
export function flows(v,p,t){
 const m=v.series[t],k=1-v.unique;
 const agents=p.agent*m.a,rent=p.cloud*m.c,added=(agents*1200+rent)*v.multiple;
 const n=m.n+agents,h=m.n+agents*k;
 const shared=m.common+k*added,exit=shared+v.unique*added+m.risk;
 const campaign=(3500000+p.total*unit)/12,ai=500000*usd/12;
 const nodes=annualBase/12+increment*n*compute;
 const retire=n*62-nodes-ai-campaign;
 const other=h*62-(annualBase/12+increment*h*compute)-campaign;
 const common=f.nonfee*usd+m.r*.5/12;
 return {agents,rent,n,h,shared,exit,added,risk:m.risk,attributed:added*v.unique,shock:m.shock,
  campaign,ai,nodes,retire,other,cash:common+n*compute+retire+rent*v.fresh/12,control:common+h*compute+other+rent*k*v.fresh/12};
}
const round=x=>Math.sign(x)*Math.floor(Math.abs(x)+.5);
export const fields=['id','lift','price','former','liquid','worst','space','first','exit','flags'];
export function simulate(v,p,detail=null){
 let e=f.supply,h=e,old=f.legacy,unpaid=0,earned=0,last=e;
 let low=1e30,worst=1e30,first,m=flows(v,p,0),former,liquid,price,exitBurn=0,stakeBurn=0;
 for(let t=0;t<240;t++){
   if(m.retire<0||m.other<0||m.exit<=0)return null;
   const pending=t===0?f.pending:0;
   const x=m.exit*m.shock/(e+old+pending),y=m.shared/(h+unpaid+old+pending);
   const due=old*f.redemption+pending,mint=unpaid*f.redemption,award=h*rates[t];
   const burned=f.fee+m.cash/x,ref=f.fee+m.control/y;
   old-=old*f.redemption;unpaid+=award-mint;earned+=award;
   e+=due-burned;h+=due+mint-ref;
   low=Math.min(low,e-f.locked-buffer,h-f.locked-(earned-unpaid)-buffer);
   if(low<0)return null;
   if(detail){exitBurn+=burned;stakeBurn+=ref}
   m=flows(v,p,t+1);
   if(t%12!==11)continue;
   const change=e-last;last=e;
   if(change>=-1e-6)return null;
   if(t===11)first=change;
   price=m.exit*m.shock/(e+old);
   const benchmark=m.shared/(h+unpaid+old);
   liquid=price/benchmark;former=liquid/(1+earned/f.locked);
   worst=Math.min(worst,former,liquid);
   if(detail)detail.push({year:(t+1)/12,...m,e,hSupply:h,old,earned,unpaid,change,price,benchmark,
      continuing:benchmark*(1+earned/f.locked),former,liquid,low,exitBurn,stakeBurn,premium:m.exit/m.shared-1});
 }
 if(liquid<1)return null;
 // Exclude temporary trading impact from the structural network premium.
 const lift=m.exit/m.shared-1,hit=m.exit>=m.shared*(1+target);
 const parity=former>=1&&price>=floor;
 return {id:p.id,lift:round(lift*1e6),price:round(price*1e6),former:round(former*1e6),
    liquid:round(liquid*1e6),worst:round(worst*1e6),space:round(low),first:round(first),exit:round(e),
    flags:Number(hit)+2*Number(parity)+4*Number(worst>=1)};
}
export function prefer(a,b,j){
 if(!b)return true;
 const x=plans[a.id],y=plans[b.id];
 if(j<2&&x.total!==y.total)return x.total<y.total;
 if(a.price!==b.price)return a.price>b.price;
 if(a.former!==b.former)return a.former>b.former;
 if(a.worst!==b.worst)return a.worst>b.worst;
 if(x.total!==y.total)return x.total<y.total;
 return a.id<b.id;
}
export function scan(w,all=null){
 const v=prepare(w),picks=[null,null,null,null];
 let eligible=0,hits=0,dual=0,annual=0;
 for(const p of plans){
    const r=simulate(v,p);
    if(all)all.push(r);
    if(!r)continue;
    const hit=!!(r.flags&1),both=(r.flags&3)===3;
    eligible++;if(hit)hits++;if(both)dual++;if(r.flags===7)annual++;
    for(let j=0;j<4;j++)if((j===3||(j===0?hit:both))&&prefer(r,picks[j],j))picks[j]=r;
 }
 return {eligible,hits,dual,annual,picks};
}
export function search(){
 const all=worlds.map(()=>[]);
 return {grids:worlds.map((w,i)=>scan(w,all[i])),all};
}
export function trace(w,id){
 const p=plans[id];if(!p)return null;
 const v=prepare(w),annual=[],result=simulate(v,p,annual);
 return result?{v,p,result,annual,first:flows(v,p,0),last:annual.at(-1)}:null;
}
