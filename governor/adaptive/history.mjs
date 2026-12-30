import {history as prior} from '../differential/history.mjs';
import {risk} from '../differential/compare.mjs';
import {decode,fingerprint} from './compare.mjs';
import {packet as evidence,pairs,replay} from './replay.mjs';
import samples from './observations.json' with {type:'json'};
if(samples.fixture!==fingerprint||Object.keys(samples.runs).length!==13)throw Error('Wrong sequence set');
export const archive=pairs.map(x=>{
 const packet=evidence(x,samples.runs[x.id]);
 return {...x,packet,...decode(x,replay(x.id),packet)};
});
export function predictions(r,x){
 const standard=r.lab.a.change|r.lab.b.change;
 const forecast=flag=>risk(r.prob[5],standard||flag);
 return {standard,adaptive:x,allOnly:forecast(0),ordered:forecast(x.control),prob:[...r.prob,forecast(x.flags)]};
}
export const history=prior.map(r=>{
 const x=archive.find(z=>r.lab.id===z.id);
 if(!x||x.at!==r.lab.at||x.old!==r.old||x.next!==r.version||x.digests.join()!==r.lab.digests.join())throw Error('Unmatched sequence evidence');
 return {...r,...predictions(r,x)};
});
