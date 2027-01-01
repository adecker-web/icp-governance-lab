import {load,save} from './io.mjs';
import {engineKey,subnetKey} from './wire.mjs';
import {registry} from './registry.mjs';
import range from './range.json' with {type:'json'};
const api=await registry(),keys=[...new Set([engineKey,...load('requests').filter(r=>r.args?.subnet_id).map(r=>subnetKey(r.args.subnet_id))])].sort();
const seeds=[];
for(let i=0;i<keys.length;i+=5){
 const rows=await Promise.all(keys.slice(i,i+5).map(k=>api.get(k,range.start)));
 seeds.push(...rows.filter(Boolean));
}
console.log(keys.length,'keys,',seeds.length,'present at',range.start);save('seeds',seeds);
