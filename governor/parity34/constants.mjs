import {f,products,cases,usd,rules,rates,annualBase,buffer} from './economy.mjs';
import {design} from '../revenue/replay.mjs';
import {writeFileSync} from 'node:fs';
const {supply,locked,legacy,pending,spot:openingSpot,redemption:redeem,nonfee,fee}=f;
const {price,margin,increment}=design;
const {maxSavingCents:maxSaving,maxAdded}=rules;
const constants={supply,locked,legacy,pending,openingSpot,redeem,nonfee,fee,price,margin,increment,usd,annualBase,buffer};
writeFileSync('build/34/constants.json',JSON.stringify({constants,maxSaving,maxAdded,rates,
 offers:products.map(r=>r.slice(2)),worlds:cases.map(s=>s.slice(1))})+'\n');
