// Offline boundary for Phase 112. The learned reader supplies a typed suggestion only.
// Its JSON has no fields for votes, approval, payload, arithmetic, or the resulting state.
import {step} from '../paths80/model.mjs';
import source from '../proof112/archive.json' with {type:'json'};
import features from '../proof112/features.json' with {type:'json'};
import fitted from '../proof112/lock.json' with {type:'json'};
const family=['engine','guest','members'];
const archive=new Map(source.rows.map(r=>[r.packet[0][0],r]));
const vectors=new Map(features.rows.map(([id,...v])=>[id,v]));

// Reproduce the nearest centroid on fixed title features. Do not consult the expected family.
export function extract(id,title,x=vectors.get(id),head=fitted.head){
 if(!Array.isArray(x)||x.length!==96||!x.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=2048))
  throw Error('Invalid title features');
 const d=head.sums.map(s=>s.reduce((a,b,j)=>a+(b-head.n*x[j])**2,0));
 const proposed=family[d.indexOf(Math.min(...d))];
 return {id,title,proposed};
}
export function check(id,suggestion){
 const row=archive.get(id);
 const defer=reason=>({state:'defer',reason});
 if(!row||!suggestion||Object.getPrototypeOf(suggestion)!==Object.prototype||
    Object.keys(suggestion).sort().join(',')!=='id,proposed,title'||suggestion.id!==id||
    suggestion.title!==row.title)return defer('source');
 const [meta,before,op,parents]=row.packet;
 if(suggestion.proposed!==family[meta[1]]||op[0]!==meta[1])return defer('type');
 if(meta[4]!==1)return defer('payload');
 if(meta[5]!==0)return defer('wording');
 const next=step(before,op);
 if(!next)return defer('invalid');
 if(parents.length)return defer('dependencies');
 return {state:'field only',next};
}
