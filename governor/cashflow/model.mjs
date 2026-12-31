// Policy counterfactuals, separate from actual Cloud Engine settlements.
import {opening as f,usd,monthly,products,design} from '../revenue/replay.mjs';
import {nns,flows,providerXDR,floor} from './audit.mjs';
import obs from '../economics/observations.json' with {type:'json'};
export const names=['Spending controls','Job delivery','Quote checks'];
const annualAI=design.cases[0][4]*usd;
const day=Number(nns.event.day_after_genesis);
export const pool=d=>0.6329*0.05*(1+Math.max(0,1-d/2922)**2);
let supply=BigInt(obs.boundaries['1780272000']),available=0;
for(const [date,delta] of obs.daily){
 const dateDay=day+(Date.parse(date)-Date.parse('2026-12-30'))/86400000;
 available+=Number(supply)/1e8*pool(dateDay)/365.25;
 supply+=BigInt(delta);
}
export const utilization=flows[1].awards/available;
// Monthly opening supply, midpoint reward rate. Never reduce the observed
// post-reform awards by the Mission 70 multiplier for a second time.
const rates=Array.from({length:240},(_,t)=>pool(day+(t+.5)*365.25/12)/12);
export const profiles=[
 ['Published Phase 33','legacy',null],
 ['Restore XDR budget only','xdr',null],
 ['Full XDR budget · Mission 70','xdr',utilization],
 ['Match ICP payout · Mission 70','tokens',utilization],
 ['December provider budget · Mission 70','december',utilization],
 ['Full XDR budget · entire reward pool','xdr',1],
 ['Match ICP payout · entire reward pool','tokens',1]
];
const gross=design.goal*design.price*12;
const nominal=providerXDR*usd*12;
const dec=flows[2].providers*floor*usd*12;
const atFloor=Math.max(f.spot,floor);
export function path({budget,compute=0,retire=0,refRetire=0,governance=0,provider=0,pct=utilization,speed=1}){
 const price=f.spot*usd,organic=f.nonfee/f.spot+f.fee;
 const remove=organic+(compute+retire)/12/price;
 const compare=organic+(compute+refRetire)/12/price;
 let old=f.legacy,exit=f.supply,stake=f.supply,unpaid=0,earned=0,last=exit,down=0,first,firstAward,firstRedeem,firstRef;
 for(let t=0;t<240;t++){
   const red=f.redemption*speed,legacy=old*red,prior=legacy+(t===0?f.pending:0);
   const node=provider/12/usd/Math.max(t===0?f.lag:f.spot,floor);
   const award=stake*(pct===null?f.awardRate:rates[t]*pct),mint=unpaid*red;
   old-=legacy;unpaid+=award-mint;earned+=award;
   exit+=prior+node+governance/12/price-remove;
   stake+=prior+node+mint-compare;
   if(exit<=0||stake<=f.locked)return null;
   if(t===11){first=exit-f.supply;firstAward=earned;firstRedeem=earned-unpaid;firstRef=stake-f.supply}
   if((t+1)%12===0){if(exit<last-1e-6)down++;last=exit}
 }
 const liquid=(stake+unpaid+old)/(exit+old);
 return {budget,first,firstAward,firstRedeem,firstRef,down,liquid,former:liquid/(1+earned/f.locked),exit,stake};
}
export function proposal(i,product,cents){
 if(!profiles[i]||!products[product]||!Number.isInteger(cents)||cents<0||cents>10000)throw Error('Invalid plan');
 const [,rule,pct]=profiles[i];
 const m=monthly(0,{product,fee:cents/100,route:1});
 const base={legacy:f.provider*usd*12,xdr:nominal,tokens:nominal*f.spot/atFloor,december:dec}[rule];
 // Only baseline public node payouts are repriced. The incremental service cost is fixed in USD.
 const budget=base+12*design.increment*m.compute;
 const receipt=12*m.captured;
 const retire=receipt-budget-annualAI;
 if(!m.valid||retire<-.000001)return null;
 const r=path({budget,compute:m.fresh*12,retire,refRetire:retire+annualAI,pct});
 return r?{product,cents,receipt,margin:m.margin/m.n,retire,annualAI,...r}:null;
}
const eligible=p=>p&&p.down===20&&p.liquid>=1;
export function scan(i){
 let cheapest=null,best=null,parity=null,highest=null,count=0,funded=0;
 const better=(p,q)=>!q||p.former>q.former||(p.former===q.former&&p.cents<q.cents);
 for(let product=0;product<3;product++)for(let cents=0;cents<=10000;cents++){
    const p=proposal(i,product,cents);
    if(!p)continue;
    funded++;
    if(!eligible(p))continue;
    if(!cheapest||p.cents<cheapest.cents||(p.cents===cheapest.cents&&better(p,cheapest)))cheapest=p;
    if(better(p,best))best=p;
    if(p.former>=1){
      count++;
      if(!parity||p.cents<parity.cents)parity=p;
      if(!highest||p.cents>highest.cents)highest=p;
    }
 }
 return {profile:profiles[i][0],funded,count,cheapest,parity,best,highest};
}
// The CE service route is mutually exclusive with the proposed agent fee.
// Bills can spend inventory. Only the independently assumed incremental share
// bought by conversion affects ICP supply. Never add a second 20% ICP burn.
export function engine(rentShare=1,fresh=.2,speed=1){
 if(![rentShare,fresh].every(x=>Number.isFinite(x)&&x>=0&&x<=1)||!(speed>=0&&speed<=2))throw Error('Invalid sensitivity');
 const rent=gross*rentShare,extra=rent*fresh;
 const providerMint=nominal/usd/atFloor,aiMint=annualAI/(usd*f.spot);
 const remainder=f.legacy*(1-(1-f.redemption*speed)**12)+f.pending;
 const baselineBurn=12*(f.nonfee/f.spot+f.fee);
 const first=providerMint+aiMint+remainder-baselineBurn-extra/(usd*f.spot);
 const needed=Math.max(0,(first+extra/(usd*f.spot))*usd*f.spot);
 const compare=path({budget:nominal,provider:nominal,governance:annualAI,compute:extra,speed});
 return {gross,rent,providers:rent*.8,network:rent*.2,extra,providerMint,aiMint,remainder,baselineBurn,first,needed,
  requiredRent:fresh?needed/fresh:null,requiredFresh:rent?needed/rent:null,
  agents:fresh*rentShare>0?Math.floor(needed/(12*design.price*fresh*rentShare))+1:null,
  horizon:compare};
}
export function simulate(){
 return {utilization,annualAI,profiles:profiles.map((_,i)=>scan(i)),examples:[[0,0],[1,.2],[1,1],[.10,1],[1,.2,0],[1,.2,2]].map(a=>engine(...a))};
}
