import {f,usd,buffer,rates,annualBase,compute,outside,increment,design,opening,fees,scenarios} from './economy.mjs';
export function constants(){
 const {supply,locked,legacy,pending,redemption,nonfee,fee}=f;
 const {price,unit,fade,cost}=design;
 return {fixed:{supply,locked,legacy,pending,redemption,nonfee,fee,usd,buffer,annualBase,compute,outside,increment,opening,price,unit,fade,cost},
   rates,fees,worlds:scenarios.map(s=>s.slice(1)),premiums:scenarios.map(s=>Array.from({length:241},(_,t)=>(1+s[11])**(t/240)))};
}
