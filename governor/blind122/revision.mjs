// Freeze again before the next thousand IDs. Only earlier records are imported here.
import {predict,features,labels,normalize,rule} from './reader.mjs';
import {operation} from './score.mjs';
import train from '../../benchmarks/v3/train-titles.json' with {type:'json'};
import trainKey from '../../benchmarks/v3/train-key.json' with {type:'json'};
import dev from '../../benchmarks/v3/development-titles.json' with {type:'json'};
import devKey from '../../benchmarks/v3/development-key.json' with {type:'json'};
import first from '../../benchmarks/v3/exam-titles.json' with {type:'json'};
import firstKey from '../../benchmarks/v3/exam-key.json' with {type:'json'};
export const names=labels.concat([...new Set(firstKey.map(operation).filter(k=>!labels.includes(k)))].sort());
export const secondMethods=['Original rules','First fallback','Revised rules','Revised rules with memory'];
const titles=[...train,...dev,...first],keys=[...trainKey,...devKey,...firstKey];
const seen=new Set(titles.map(([,t])=>t));
const templates=new Map();
for(const [i,[id,t]] of titles.entries()){
 if(keys[i][0]!==id)throw Error('Misaligned source');
 const key=normalize(t),k=names.indexOf(operation(keys[i]));
 if(k<=0)throw Error('Unencoded class');
 const old=templates.get(key);
 templates.set(key,old===undefined||old===k?k:0);
}
// Competing deterministic repair. The original reader confused two operating systems.
// Registering a neuron can be requested through a non-executing motion.
const fixes=[
 [/^elect new ic\/guestos revision \(commit [a-f0-9]{7,40}\)$/,'ReviseElectedGuestosVersions'],
 [/^elect new ic\/hostos revision \(commit [a-f0-9]{7,40}\)$/,'ReviseElectedHostosVersions'],
 [/^set hostos version: [a-f0-9]{40} on [0-9]+ nodes?$/,'DeployHostosToSomeNodes'],
 [/^creating a new subnet$/,'CreateSubnet'],
 [/^update configuration of subnet: [a-z0-9]{5}$/,'UpdateConfigOfSubnet']
];
const neuron=names.indexOf('RegisterKnownNeuron');
export function combineSecond(old,patch,match,ambiguous){
 const hand=old===neuron?0:patch||old;
 if(ambiguous||old===neuron||match===neuron||hand&&match&&match!==hand)return [hand,0];
 return [hand,hand||match];
}
export function revise(items){
 return items.map(([id,t])=>{
  const norm=normalize(t),novel=Number(!templates.has(norm)),match=templates.get(norm)??0;
  const ambiguous=Number(!novel&&!match);
  const found=fixes.find(([re])=>re.test(t.toLowerCase().trim()));
  const patch=found?names.indexOf(found[1]):0;
  const old=rule(t),hybrid=predict(features(t))[3];
  // Collapse variable IDs and counts only. No approximate matches across different terms.
  const [hand,updated]=combineSecond(old,patch,match,ambiguous);
  return [id,old,novel,Number(!seen.has(t)),patch,match,ambiguous,neuron,0,0,old,hybrid,hand,updated];
 });
}
