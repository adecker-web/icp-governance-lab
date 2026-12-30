import {history as prior} from '../stateful/history.mjs';
import {risk} from '../differential/compare.mjs';
import {decode,fingerprint} from '../adaptive/compare.mjs';
import {packet as evidence,pairs} from './replay.mjs';
import samples from './observations.json' with {type:'json'};
if(samples.fixture!==fingerprint||Object.keys(samples.runs).length!==13)throw Error('Wrong sequence set');
import {resolve,deliberation} from './plan.mjs';
export const archive=pairs.map(x=>{
 const packet=evidence(x,samples.runs[x.id]);
 return {...x,packet,reviews:deliberation(x),...decode(x,resolve(x),packet)};
});
export function predictions(r,x){
 const standard=r.lab.a.change|r.lab.b.change;
 const forecast=flag=>risk(r.prob[5],standard||flag);
 return {standard,council:x,lexOnly:forecast(x.flags),triOnly:forecast(x.control),prob:[...r.prob,forecast(x.flags||x.control)]};
}
export const history=prior.map(r=>{
 const x=archive.find(z=>r.lab.id===z.id);
 if(!x||['id','at','old','next','prompt','context','second','fallback'].some(k=>x[k]!==r.stateful[k])||x.at!==r.lab.at||x.old!==r.old||x.next!==r.version||x.digests.join()!==r.lab.digests.join())throw Error('Unmatched sequence evidence');
 return {...r,...predictions(r,x)};
});
