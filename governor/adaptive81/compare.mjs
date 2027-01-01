// Supplemental check after the main scores. Did the learned probabilities change the schedule?
import rows from './cases.json' with {type:'json'};
import {atDelay,inspect} from './replay.mjs';
import {schedule} from './model.mjs';
import {save} from './io.mjs';
function check(rows){
 const plans=rows.map(c=>({c,real:inspect(c.packet),late:inspect(atDelay(c,24).packet)}));
 const lower=plans.filter(z=>z.late.blindDown),intent=lower.filter(z=>z.real.blindDown);
 const high=rows.filter(c=>schedule(c.p[0])[0]===1);
 const earlier=(a,b)=>schedule(a)[0]!==schedule(b)[0];
 return {n:rows.length,fast:high.length,noTitleDifference:rows.filter(c=>earlier(c.p[0],c.p[1])).length,
  typeDifference:rows.filter(c=>earlier(c.p[0],c.p[2])).length,fastKinds:[0,1,2,3].map(k=>high.filter(c=>c.k===k).length),
  rollbackAtFiling:intent.map(v=>v.c.id),newDecreases:lower.filter(z=>!z.real.blindDown).length,
  directDown:lower.filter(z=>z.c.direct).length,distinctPairs:new Set(lower.map(z=>z.c.packet[2].slice(1,3).map(i=>z.c.dict[i-1]).join('/'))).size};
}
const a={primary:check(rows.filter(c=>c.id<=145000)),replay:check(rows.filter(c=>c.id>145000))};console.log(a);save('comparison',a);
