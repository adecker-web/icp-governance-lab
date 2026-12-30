import {history as earlier} from '../regression/history.mjs';
import {encode,decode,risk,fingerprint} from './compare.mjs';
import samples from './observations.json' with {type:'json'};
import pairs from './pairs.json' with {type:'json'};
import pins from './digests.json' with {type:'json'};
import answers from './outputs.json' with {type:'json'};
if(samples.fixture!==fingerprint||Object.keys(samples.versions).length!==14)throw Error('Wrong fixture set');
export const archive=pairs.map(p=>{
 const a=samples.versions[p.old],b=samples.versions[p.next],plan=answers[p.id];
 if(a.sha256!==pins[p.old]||b.sha256!==pins[p.next])throw Error('Wrong runtime');
 const packet=encode(p,plan,a,b);
 return {...p,packet,plan,...decode(p,plan,packet)};
});
export const history=earlier.map(x=>{
 const lab=archive.find(i=>x.old===i.old&&x.version===i.next);
 if(!lab||lab.at>=x.filed)throw Error('Wrong release evidence');
 return {...x,lab,prob:[...x.prob,risk(x.prob[5],lab.flags)],fixed:risk(x.prob[5],lab.control)};
});
