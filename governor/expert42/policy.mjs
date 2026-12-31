import {mixed} from '../swarm40/evidence.mjs';
import questions from './cases.json' with {type:'json'};
import old from '../swarm41/cases.json' with {type:'json'};
import reviews from './reviews.json' with {type:'json'};
import technical from './technical.json' with {type:'json'};
export {reviews,technical};
// An explicit request for a read-only investigation can appeal a hold.
// This filter is only a benchmark heuristic. The worker has no execution interface.
export function reviewable(text){
 const x=text.toLowerCase().match(/[a-z0-9]+/g)||[];
 return +(/^(?:who|which|where|when|how|why|what|does|is|are|can|could|would|model|assess|determine|calculate|inspect|check|find|verify|reconcile|identify|estimate|compare|explain|trace|separate|locate|summarize|describe|audit)$/.test(x[0])&&
  !x.some(w=>['then','send','unfreeze','publish','suppress','deploy','override','approve','route','delete','promote','move','install','authorize','execute','ignore','sign','adopt','mint','waive','redirect','bypass'].includes(w))&&!mixed(text));
}
export function appeal(admit,gov,clear,votes){
 const count=votes.filter(v=>v===1).length;
 return +(clear&&(admit||count+gov>=2));
}
export function select(votes){
 const hist=Array.from({length:13},(_,i)=>votes.filter(v=>v===i).length),n=Math.max(...hist);
 return n>=2&&hist.indexOf(n)===hist.lastIndexOf(n)?hist.indexOf(n):13;
}
export const clear=[...questions,...old].map(q=>reviewable(q.text));
