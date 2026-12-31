// Matched cash flows in USD. Supply and outstanding claims in ICP.
// The proposal engine never changes the handover, voting rights or accrued rewards.
import {opening as f,products,cases,usd,design} from '../revenue/replay.mjs';
import {providerXDR,nns} from '../cashflow/audit.mjs';
import {pool,utilization,names} from '../cashflow/model.mjs';
import rules from './rules.json' with {type:'json'};
export {f,products,cases,usd,rules,names};
const {maxSavingCents,maxAdded,liquidBuffer,scale}=rules;
const {margin,price,increment}=design;
export const labels=[...rules.mandate.slice(0,4),'No changes','Fixed price settlement'];
export const rates=Array.from({length:240},(_,i)=>pool(Number(nns.event.day_after_genesis)+(i+.5)*365.25/12)/12*utilization);
export const round=x=>Math.sign(x)*Math.floor(Math.abs(x)+.5);
export const annualBase=providerXDR*usd*12;
export const buffer=(f.supply-f.locked)*liquidBuffer;
export function inputs(s,k){
 const [,base,fx,node,ai,fresh,speed,cost,paid]=s;
 const [,,compute,external]=products[k];
 const spot=usd*f.spot*fx;
 return {base,spot,node,compute,external,cost,paid,ai:ai*usd/12,fresh,red:f.redemption*speed,
   organic:f.nonfee*usd/spot+f.fee};
}
export function budget(v,n,cents,saved){
 const capture=n*(cents/100)*v.paid;
 const nodes=(annualBase/12+increment*n*v.compute)*v.node;
 const seller=price*v.paid-v.compute-v.external-v.cost+saved/100-(cents/100)*v.paid;
 return {capture,nodes,seller,retire:capture-nodes-v.ai,ai:v.ai,compute:n*v.compute*v.fresh};
}
// The optional repricing check holds total claim value constant each month.
// The frozen reference instead uses the same conversion price throughout.
export function path(v,b,history=null,reprice=false){
 const {spot,red,organic}=v;
 const total=b.compute+b.retire;
 const burn=organic+total/spot,refBurn=organic+(total+v.ai)/spot;
 const value=spot*(f.supply+f.legacy+f.pending);
 let exit=f.supply,stake=f.supply,old=f.legacy,unpaid=0,earned=0,prior=exit;
 let liquid=0,former=0,down=0,worst=1,lowExit=Infinity,lowStake=Infinity,first,minYear=0;
 for(let t=0;t<240;t++){
   const oldPay=old*red,mint=unpaid*red,award=stake*rates[t];
   const due=oldPay+(t?0:f.pending);
   const eRate=reprice?value/(exit+old+(t?0:f.pending)):spot;
   const sRate=reprice?value/(stake+unpaid+old+(t?0:f.pending)):spot;
   old-=oldPay;unpaid+=award-mint;earned+=award;
   exit+=due-(reprice?f.fee+(f.nonfee*usd+total)/eRate:burn);
   stake+=due+mint-(reprice?f.fee+(f.nonfee*usd+total+v.ai)/sRate:refBurn);
   if(exit<=0||stake<=f.locked)return null;
   lowExit=Math.min(lowExit,exit-f.locked);
   lowStake=Math.min(lowStake,stake-f.locked-(earned-unpaid));
   if((t+1)%12===0){
     const year=(t+1)/12,change=exit-prior;prior=exit;
     if(year===1)first=change;
     if(change< -1e-6)down++;
     liquid=(stake+unpaid+old)/(exit+old);
     former=liquid/(1+earned/f.locked);
     if(former<worst){worst=former;minYear=year}
     if(history)history.push({year,exit,stake,unpaid,old,earned,change,liquid,former,exitPrice:eRate,stakePrice:sRate});
   }
 }
 const grant=Math.ceil(Math.max(0,1/worst-1)*scale);
 return {first,exit,stake,liquid,former,worst,minYear,grant,lowExit,lowStake,down};
}
export function minimumSaving(v,cents){
 return Math.max(0,Math.ceil((margin+v.cost+v.compute+v.external-price*v.paid)*100+cents*v.paid-1e-8));
}
export const maximumFee=v=>Math.min(10000,Math.floor((price*v.paid-v.compute-v.external-v.cost-margin)*100/v.paid+1e-8));
export function evaluate(s,k,n,cents,saved,history=null,reprice=false){
 const v=inputs(s,k),b=budget(v,n,cents,saved);
 if(![n,cents,saved].every(Number.isSafeInteger)||n<1||n<v.base||n>v.base+maxAdded||
    cents<0||cents>10000||saved<0||saved>maxSavingCents||saved>v.cost*100||b.seller<margin-1e-9||b.retire< -1e-7)return null;
 const r=path(v,b,history,reprice);
 return r?{k,n,cents,saved,...b,...r}:null;
}
const eligible=r=>r&&r.down===20&&r.liquid>=1;
function candidate(r,g=0){
 const adjusted=r.former*(1+g/scale);
 return {k:r.k,n:r.n,cents:r.cents,saved:r.saved,g,liquid:round(r.liquid*scale),former:round(adjusted*scale),first:round(r.first),exit:round(r.exit)};
}
function prefer(p,q,i){
 if(!q)return true;
 const metric=x=>i===0?x.saved:i===1?x.n:(i===2||i===5)?x.g:-Math.min(x.former,x.liquid);
 return metric(p)!==metric(q)?metric(p)<metric(q):p.cents!==q.cents?p.cents<q.cents:p.k<q.k;
}
export function search(s){
 const picks=Array(6).fill(null);
 let funded=0,clears=0,cohort=0;
 const consider=(i,p)=>{if(prefer(p,picks[i],i))picks[i]=p};
 if(s[1]>0)for(let k=0;k<3;k++){
   const v=inputs(s,k),n=v.base;
   for(let c=0;c<=10000;c++){
     const saved=minimumSaving(v,c);
     if(saved>maxSavingCents)break;
     const r=evaluate(s,k,n,c,saved);
     if(!r)continue;
     if(!saved)funded++;
     if(!eligible(r))continue;
     const p=candidate(r);
     if(!saved){
       consider(4,p);
       // A separate conditional quote. Require all original principal, the
       // outside grant and redeemed new awards to fit in their respective paths.
       if(r.lowExit-f.locked*r.grant/scale>=buffer&&r.lowStake>=buffer){
         const g=candidate(r,r.grant);
         if(r.worst*(1+g.g/scale)>=1-1e-12){
           consider(5,g);
           const d=evaluate(s,k,n,c,0,null,true);
           if(eligible(d)&&d.lowStake>=buffer){
             const both=Math.max(r.grant,d.grant);
             if(Math.min(r.lowExit,d.lowExit)-f.locked*both/scale>=buffer){
               cohort++;consider(2,candidate(r,both));
             }
           }
         }
       }
     }
     if(r.former>=1){
       clears++;consider(0,p);consider(3,p);
     }
   }
   const fee=maximumFee(v);
   for(let added=0;added<=maxAdded;added++){
     const r=evaluate(s,k,n+added,fee,0);
     if(eligible(r)&&r.former>=1){consider(1,candidate(r));break}
   }
 }
 const mask=picks.slice(0,4).reduce((z,p,i)=>z+(p?1<<i:0),0);
 return {funded,clears,cohort,mask,picks};
}
export const solve=()=>cases.map(search);
export function trace(s,p,dynamic=false){
 if(!p)return null;
 const history=[],r=evaluate(s,p.k,p.n,p.cents,p.saved,history,dynamic);
 if(!r)return null;
 const grant=f.locked*p.g/scale,top=1+p.g/scale;
 for(const h of history)h.former*=top;
 return {...r,former:r.former*top,worst:r.worst*top,transfer:grant,usdTransfer:grant*inputs(s,p.k).spot,
    reserve:Math.min(r.lowExit-grant,r.lowStake)-buffer,claimCover:r.exit/(f.locked+grant),
    uplift:1/(r.former*top)-1,history};
}
