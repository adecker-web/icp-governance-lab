// Paired endpoints and attribution paths. Intermediate masks describe mechanisms, never rollout options.
import {f,usd,opening,spot,compute,annualBase,increment,rates,buffer} from '../valuation35/economy.mjs';
import design from './design.json' with {type:'json'};
export {f,usd,opening,spot,compute,annualBase,increment,rates,buffer,design};
export const {worlds,factors,audiences,directions}=design;
export const params=w=>Object.fromEntries(design.fields.map((k,i)=>[k,w[i+1]]));
export const vector=values=>['Custom',...design.fields.map(k=>values[k]??params(worlds[0])[k])];
export const fields=['mask','price','wealth','market','agents','first','supply','minted','awards','low','checks'];
const round=x=>Math.sign(x)*Math.floor(Math.abs(x)+.5);
export function prepare(w){
 const v=params(w);
 if(!Object.values(v).every(Number.isFinite)||[v.sell,v.bid,v.retailIn,v.retailOut,v.fundIn,v.fundOut,v.marketing].some(x=>x<0||x>1)||
   v.entry< -100||v.entry>120||v.keep>120||v.keep< -100||Math.abs(v.portable)>75||v.depth<.05||v.depth>1||
   [v.liquidity,v.capture,v.risk].some(x=>x<0||x>500)||Math.abs(v.liquidity+v.capture-v.risk)>500)throw Error('Outside experiment range');
 const retail=f.locked*(v.retailIn-v.retailOut),fund=f.locked*(v.fundIn-v.fundOut),netBp=v.liquidity+v.capture-v.risk;
 return {...v,retail,fund,netBp,depthICP:v.depth*(f.supply-f.locked),campaign:v.marketing*3500000/12};
}
export function channels(v,mask){
 if(!Number.isInteger(mask)||mask<0||mask>63)throw Error('Invalid coalition');
 const stop=!!(mask&1),net=(mask&2?f.locked*(v.sell-v.bid):0)-(mask&4?v.retail:0)-(mask&8?v.fund:0);
 const impact=net>=0?1/(1+net/v.depthICP):1-net/v.depthICP;
 const joins=v.marketing*3000000/12/1500*(1+v.portable/100)*(1+(mask&16?v.entry:0)/100);
 const keep=.985+(mask&16?v.keep:0)/10000;
 return {stop,net,impact,joins,keep,bp:mask&32?v.netBp:0};
}
export function simulate(v,mask,detail=null){
 const {stop,impact,joins,keep,bp}=channels(v,mask);
 let supply=f.supply,old=f.legacy,unpaid=0,earned=0,last=supply,n=0,rent=0,fade=1;
 let low=1e30,first,down=true,burn=0,price,wealth,market,fees=0;
 const ai=500000*usd/12;
 for(let t=0;t<=240;t++){
   const pending=!t?f.pending:0,netRate=bp/10000*Math.min(t/120,1);
   const repriced=opening*netRate/(.1-netRate);
   market=opening+5*(n*1200+rent)+repriced;
   price=market*(1+(impact-1)*fade)/(supply+old+unpaid+pending);
   wealth=price*(1+earned/f.locked);
   const accounts=49000+n,nodes=annualBase/12+increment*accounts*compute;
   const surplus=accounts*62-nodes-ai-v.campaign;
   if(surplus<0||price<=0)throw Error('Unfunded or invalid conversion price');
   if(t>0&&t%12===0){
     const change=supply-last;last=supply;
     if(t===12)first=change;
     if(change>=-1e-6)down=false;
     if(detail)detail.push({year:t/12,accounts,rent,change,supply,old,unpaid,earned,redeemed:earned-unpaid,low,price,wealth,
       market,repriced,burn,nodes,ai,surplus,fees,shock:(impact-1)*fade,down});
   }
   if(t===240)break;
   const cash=f.nonfee*usd+accounts*compute+rent*.5/12+surplus;
   const due=old*f.redemption+pending,mint=unpaid*f.redemption,award=stop?0:supply*rates[t];
   const removed=f.fee+cash/price;
   old-=old*f.redemption;unpaid+=award-mint;earned+=award;supply+=due+mint-removed;
   low=Math.min(low,supply-f.locked-(earned-unpaid)-buffer);
   burn+=removed;fees+=accounts*62;
   n=n*keep+joins;rent=rent*.982+v.marketing*500000/12*1.5;fade*=.9;
 }
 return {mask,price:round(price*1e6),wealth:round(wealth*1e6),market:round(market/10),agents:round((49000+n)*1000),
  first:round(first),supply:round(supply),minted:round(earned-unpaid),awards:round(earned),low:round(low),checks:Number(down)+2*Number(low>=0)};
}
export const direction=x=>x>0?0:x<0?2:1;
export function scan(w,all=[]){
 const v=prepare(w);
 for(let i=0;i<64;i++)all.push(simulate(v,i));
 const a=all[0],b=all[63];
 const liq=direction(b.price-a.price),prev=direction(b.price-a.wealth);
 const menu=[direction(v.retail),direction(v.fund),direction(b.agents-a.agents),liq===prev?liq:3];
 return {menu,valid:Number((a.checks&2)!==0&&b.checks===3),parity:Number(b.price>=a.price&&b.price>=a.wealth)};
}
export function search(){
 const all=worlds.map(()=>[]);
 const grids=worlds.map((w,i)=>scan(w,all[i]));
 return {all,grids};
}
export function trace(w,mask){
 const v=prepare(w),annual=[],result=simulate(v,mask,annual);
 return {v,mask,annual,result,last:annual.at(-1),channels:channels(v,mask)};
}
