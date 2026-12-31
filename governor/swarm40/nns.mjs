// Public NNS tallies by topic. Deliberately exclude identities and individual ballots.
import {HttpAgent,Actor} from '@icp-sdk/core/agent';
import {IDL as I} from '@icp-sdk/core/candid';
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const {Record,Opt,Vec,Nat32,Int32,Nat64,Bool}=I,id=Record({id:Nat64});
const request=Record({limit:Nat32,include_reward_status:Vec(Int32),include_status:Vec(Int32),exclude_topic:Vec(Int32),
 before_proposal:Opt(id),include_all_manage_neuron_proposals:Opt(Bool),omit_large_fields:Opt(Bool),return_self_describing_action:Opt(Bool)});
const tally=Record({yes:Nat64,no:Nat64,total:Nat64,timestamp_seconds:Nat64});
const info=Record({id:Opt(id),topic:Int32,status:Int32,proposal_timestamp_seconds:Nat64,
 decided_timestamp_seconds:Nat64,latest_tally:Opt(tally),reward_status:Int32});
const canisterId='rrkah-fqaaa-aaaaa-aaaaq-cai';
const agent=await HttpAgent.create({host:'https://icp-api.io'});
const api=Actor.createActor(()=>I.Service({list_proposals:I.Func([request],[Record({proposal_info:Vec(info)})],['query'])}),{agent,canisterId});
const cutoff=1798675200;
async function fetchTopic(topic){
 const exclude_topic=Array.from({length:40},(_,i)=>i).filter(k=>k!==topic);
 const {proposal_info}=await api.list_proposals({limit:100,include_reward_status:[],include_status:[2,3,4,5],exclude_topic,
   before_proposal:[],include_all_manage_neuron_proposals:[false],omit_large_fields:[true],return_self_describing_action:[true]});
 return proposal_info.filter(v=>v.topic===topic&&v.decided_timestamp_seconds<cutoff&&v.latest_tally.length&&
   v.latest_tally[0].timestamp_seconds<cutoff&&v.reward_status>=3).map(v=>{
    const t=v.latest_tally[0];
    assert.ok(t.total>0n&&t.yes+t.no<=t.total&&v.decided_timestamp_seconds>0n);
    return [Number(v.id[0].id),v.topic,Number(v.proposal_timestamp_seconds),Number(v.decided_timestamp_seconds),
      Number(t.timestamp_seconds),v.status,String(t.yes),String(t.no),String(t.total)];
 }).sort((a,b)=>b[0]-a[0]);
}
const grouped=await Promise.all([3,4].map(fetchTopic));
const data={canisterId,cutoff,columns:['id','topic','filed','decided','tally','status','yes','no','total'],rows:grouped[0].slice(0,4).concat(grouped[1].slice(0,28))};
console.log(grouped.map(g=>[g.length,g[0],g[24]]));
assert.equal(data.rows.length,32);
if(process.argv.includes('--verify')){
 const old=JSON.parse(read('swarm40/tallies.json'));
 for(const r of old.rows)assert.deepEqual(grouped.flat().find(x=>x[0]===r[0]),r);
 console.log('Archived NNS tallies matched.');
}else{
 mkdirSync('build/40',{recursive:true});
 write('build/40/tallies.json',JSON.stringify(data,null,2)+'\n');
}
