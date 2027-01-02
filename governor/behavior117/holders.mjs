// Current signed snapshot. No accounts, neuron IDs, addresses or voting keys.
import {Actor,HttpAgent} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const keys=['timestamp_seconds','total_locked_e8s','total_staked_e8s','dissolved_neurons_e8s','total_maturity_e8s_equivalent','total_staked_maturity_e8s_equivalent','total_maturity_disbursements_in_progress_e8s_equivalent','dissolving_neurons_count','not_dissolving_neurons_count'];
const metrics=I.Record(Object.fromEntries(keys.map(k=>[k,I.Nat64])));
const service=I.Service({get_metrics:I.Func([],[I.Variant({Ok:metrics,Err:I.Reserved})],['query'])});
export async function capture(agent){
 const api=Actor.createActor(()=>service,{agent,canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai'});
 const {Ok:d}=await api.get_metrics();
 assert(d&&d.timestamp_seconds>0n);
 return Object.fromEntries(keys.map(k=>[k,String(d[k])]));
}
if(import.meta.main){
 const agent=await HttpAgent.create({host:'https://icp-api.io',verifyQuerySignatures:true});
 const data=await capture(agent);
 writeFileSync('build/117/latest.json',JSON.stringify(data)+'\n');
 console.log(data);
}
