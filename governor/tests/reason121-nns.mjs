import {Principal} from '@icp-sdk/core/principal';
import assert from 'node:assert/strict';
import {compare} from '../reason121/nns.mjs';
import {hash} from '../proof112/io.mjs';
import sources from '../reason121/sources.json' with {type:'json'};
import policy from '../proof112/policy.json' with {type:'json'};

const wrapper=(s,payload,title='fixture',summary='fixture')=>[
 {id:[{id:BigInt(s.id)}],proposal:[{title:[title],summary,action:[{[s.action]:payload}]}]}
];
for(const s of sources){
 assert.equal(compare(s,[]),'absent');
 assert.throws(()=>compare(s,[{id:[],proposal:[]}]));
}
const doge=policy.find(s=>s.id===144151);
const sample=wrapper(sources[2],{motion_text:doge.text},doge.title,doge.summary);
assert.equal(compare(sources[2],sample),'matched');
assert.throws(()=>compare(sources[1],sample));
assert.throws(()=>compare({...sources[2],action:'InstallCode'},sample));
sample[0].proposal[0].summary+='!';
assert.throws(()=>compare(sources[2],sample));
const settings=sources[4];
for(const n of [10737418240n,10000000000n,9007199254740993n,null]){
 const row=wrapper(settings,{canister_id:[Principal.fromText(settings.target)],settings:[{memory_allocation:n===null?[]:[n]}]});
 if(n===10737418240n)assert.equal(compare(settings,row),'matched');
 else assert.throws(()=>compare(settings,row));
}
const code=sources[3],blob=Buffer.from(code.x,'hex');
const synthetic={...code,digest:hash(JSON.stringify([code.id,'fixture','fixture',code.target,code.x]))};
const upgrade=wrapper(code,{canister_id:[Principal.fromText(code.target)],wasm_module_hash:[blob]});
assert.equal(compare(synthetic,upgrade),'matched');
blob[31]^=1;
assert.throws(()=>compare(synthetic,upgrade));
const rollout=sources[5];
const engine=wrapper(rollout,{new_replica_version_id:[rollout.target],
 old_replica_version_id:['d3a3e2bbf45554f2bd8164b877df31f9ff758740'],deployment_progress:[0.8]});
assert.equal(compare(rollout,engine),'matched');
engine[0].proposal[0].action[0][rollout.action].deployment_progress=[1];
assert.throws(()=>compare(rollout,engine));
console.log('NNS comparison distinguishes missing records, changed fields and mismatched actions');
