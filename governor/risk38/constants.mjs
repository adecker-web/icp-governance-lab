import {worlds,f,hurdle,fullBid} from './economy.mjs';
import {annualBase,usd,opening,compute,increment,buffer} from '../demand37/economy.mjs';
import {control} from './joint.mjs';
export function constants(){
 const {supply,locked,legacy,redemption,pending,nonfee,fee}=f;
 return {fixed:{legacy,redemption,pending,hurdle,fullBid,supply,locked,nonfee,fee,annualBase,usd,opening,compute,increment,buffer},
   benchmark:control.annual.map(a=>a.wealth),worlds:worlds.map(w=>w.slice(1))};
}
