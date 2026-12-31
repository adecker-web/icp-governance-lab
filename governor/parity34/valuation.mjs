// Supplemental, client-side sensitivity after the certified search.
// A valuation premium does not fund providers, AI or an outside transfer.
import {cases,products,inputs,f,usd,rates,budget,minimumSaving,rules,buffer,evaluate} from './economy.mjs';
const s=cases[0];
// Keep the strongest minimum across both price treatments and all anniversaries
// subject to the cohort buffer. This is separate from the Phase 33 year-20 rule.
export function compare(){
 let eligible=0,parity=0,held=0,best=null;
 for(let k=0;k<products.length;k++){
   const v=inputs(s,k);
   for(let cents=0;cents<=10000;cents++){
     const saved=minimumSaving(v,cents);
     if(saved>rules.maxSavingCents)break;
     const a=evaluate(s,k,s[1],cents,saved);
     if(!a||a.down!==20||a.liquid<1)continue;
     const b=evaluate(s,k,s[1],cents,saved,null,true);
     if(!b||b.down!==20||b.liquid<1)continue;
     eligible++;
     if(Math.min(a.former,b.former)>=1)parity++;
     if(Math.min(a.lowExit,a.lowStake,b.lowExit,b.lowStake)<buffer)continue;
     held++;
     const worst=Math.min(a.worst,b.worst);
     if(!best||worst>best.worst||(worst===best.worst&&cents<best.cents))
       best={k,cents,saved,worst,fixed:a.former,repriced:b.former,headroom:Math.min(a.lowExit,a.lowStake,b.lowExit,b.lowStake)-buffer};
   }
 }
 return {eligible,parity,held,best};
}
// M is the multiple of the matched network value at year 20. The exit starts
// at the same value and compounds smoothly. The comparator stays flat.
export function premium(plan,bp){
 if(!Number.isInteger(bp)||bp<0||bp>20000)throw Error('Out of range');
 const v=inputs(s,plan.k),b=budget(v,s[1],plan.cents,plan.saved);
 const M=1+bp/10000,base=(f.supply+f.legacy+f.pending)*v.spot;
 const cash=f.nonfee*usd+b.compute+b.retire;
 let exit=f.supply,stake=exit,old=f.legacy,earned=0,unpaid=0,last=exit,worst=Infinity,minYear=0;
 let former=0,liquid=0,liquidLow=Infinity,headroom=Infinity,down=0;
 for(let t=0;t<240;t++){
   const prior=t===0?f.pending:0,vest=old*f.redemption,mint=unpaid*f.redemption,award=stake*rates[t];
   const price=base*M**(t/240)/(exit+old+prior);
   const match=base/(stake+unpaid+old+prior);
   exit+=vest+prior-(f.fee+cash/price);
   stake+=vest+prior+mint-(f.fee+(cash+b.ai)/match);
   old-=vest;earned+=award;unpaid+=award-mint;
   headroom=Math.min(headroom,exit-f.locked-buffer,stake-f.locked-(earned-unpaid)-buffer);
   if(t%12===11){
     const year=(t+1)/12;
     if(exit<last-1e-6)down++;
     last=exit;
     liquid=M**(year/20)*(stake+unpaid+old)/(exit+old);
     liquidLow=Math.min(liquidLow,liquid);
     former=liquid/(1+earned/f.locked);
     if(former<worst){worst=former;minYear=year}
   }
 }
 return {bp,former,liquid,worst,minYear,headroom,down,liquidLow};
}
export function valuationStudy(){
 const summary=compare();
 let terminal=null,allYears=null;
 for(let bp=0;bp<=20000;bp++){
   const r=premium(summary.best,bp);
   if(r.down!==20||r.headroom<0||r.liquidLow<1||r.former<1)continue;
   terminal??=r;
   if(r.worst>=1){allYears=r;break}
 }
 return {...summary,terminal,allYears};
}
