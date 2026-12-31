import {f,annualBase,usd,compute,increment,opening,rates,worlds,buffer} from './economy.mjs';
export function constants(){
 const {supply,locked,pending,legacy,redemption,nonfee,fee}=f;
 return {fixed:{supply,locked,pending,legacy,redemption,nonfee,fee,annualBase,usd,compute,increment,opening,buffer},
   rates,worlds:worlds.map(w=>w.slice(1))};
}
