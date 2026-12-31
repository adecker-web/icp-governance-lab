// Independent cent grid. The price, matched control and obligations come from Phase 30.
import {cases,products,monthly,opening as f,usd,design} from '../revenue/replay.mjs';
import {digest} from '../economics/format.mjs';
export {cases,products};
const whole=x=>Math.sign(x)*Math.floor(Math.abs(x)+.5);
const round=x=>whole(whole(x*1e5)/1e5);
export const objectives=['Lowest fee for annual deflation','Lowest fee for full parity','Maximize the weaker holder ratio','Lowest fee for the 95% floor'];
export const names=['Spending controls','Job delivery','Quote checks'];
export function evaluate(w,product,cents,history=null){
 if(!cases[w]||!products[product]||!Number.isInteger(cents)||cents<0||cents>10000)throw Error('Invalid policy');
 const m=monthly(w,{product,fee:cents/100,route:1});
 if(!m.n||!m.valid||m.shortfall>1e-6)return null;
 const organic=f.nonfee/m.x+f.fee,burn=organic+(m.fresh+m.retired)/(usd*m.x);
 const refBurn=organic+(m.fresh+(m.captured-m.paidNode))/(usd*m.x);
 const ai=(m.aiCost-m.paidAI)/(usd*m.x);
 let old=f.legacy,exit=f.supply,stake=f.supply,unpaid=0,earned=0,last=exit,years=0,first;
 for(let t=1;t<=240;t++){
   const redeemed=old*m.redemption,prior=redeemed+(t===1?f.pending:0);
   const nodes=(m.nodeCost-m.paidNode)/(usd*(t===1?f.lag:m.x));
   const award=stake*f.awardRate,mint=unpaid*m.redemption;
   old-=redeemed;unpaid+=award-mint;earned+=award;
   exit+=prior+nodes+ai-burn;
   stake+=prior+nodes-refBurn+mint;
   if(exit<=0||stake<=f.locked)return null;
   if(t===12)first=round(exit-f.supply);
   if(t%12===0){
     if(exit-last< -1e-6)years++;
     if(history){
       const share=(stake+unpaid+old)/(exit+old);
       history.push({year:t/12,exit,stake,old,unpaid,earned,change:exit-last,liquid:share,former:share/(1+earned/f.locked)});
     }
     last=exit;
   }
 }
 const share=(stake+unpaid+old)/(exit+old);
 return {product,cents,liquid:round(share*1e6),former:round(share/(1+earned/f.locked)*1e6),first,supply20:round(exit),years};
}
export const eligible=p=>!!p&&p.liquid>=1e6&&p.years===20;
export const weaker=p=>Math.min(p.former,p.liquid);
export function select(w){
 const picks=[null,null,null,null];
 let funded=0,down=0,floor95=0,parity=0;
 function consider(i,p){
    const q=picks[i];
    if(!q||(i===2&&weaker(p)!==weaker(q)?weaker(p)>weaker(q):
       p.cents!==q.cents?p.cents<q.cents:weaker(p)>weaker(q)))picks[i]=p;
 }
 if(cases[w][1]>0)for(let product=0;product<3;product++){
    const m=monthly(w,{product,fee:0,route:1});
    const rate=cases[w][1]*cases[w][8];
    const upper=Math.min(10000,Math.floor((m.margin-m.n*design.margin+1e-6)/rate*100));
    for(let fee=Math.max(0,Math.ceil((m.nodeCost+m.aiCost-1e-6)/rate*100));fee<=upper;fee++){
       const p=evaluate(w,product,fee);
       if(!p)continue;
       funded++;
       if(!eligible(p))continue;
       down++;
       consider(0,p);consider(2,p);
       if(p.former>=950000){floor95++;consider(3,p)}
       if(p.former>=1000000){parity++;consider(1,p)}
    }
 }
 return {funded,down,floor95,parity,picks};
}
export function packed(grid){
 const b=new Uint8Array(112*12),v=new DataView(b.buffer);
 let i=0;
 for(const {funded,down,floor95,parity,picks} of grid){
   const plans=picks.flatMap(p=>p?[p.product,p.cents,p.liquid,p.former,p.first,p.supply20]:[-1,0,0,0,0,0]);
   for(const n of [funded,down,floor95,parity,...plans]){
     if(!Number.isSafeInteger(n)||Math.abs(n)>=2**31)throw Error('Policy overflow');
     v.setInt32(i,n,true);i+=4;
   }
 }
 if(i!==b.length)throw Error('Incomplete policies');
 return b;
}
export async function search(){
 const grid=cases.map((_,i)=>select(i));
 return {grid,hash:await digest(packed(grid))};
}
export function policy(w,p){
 const history=[],out=evaluate(w,p.product,p.cents,history);
 if(!out)return null;
 const m=monthly(w,{product:p.product,fee:p.cents/100,route:1});
 return {...out,history,margin:m.margin/m.n,annual:{nodes:m.paidNode*12,ai:m.paidAI*12,retire:m.retired*12,collect:m.captured*12}};
}
