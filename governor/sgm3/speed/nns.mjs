// Compare aggregate proposal history to the live NNS anonymously.
// These query comparisons are distinct from archival state certificates.
import {readFileSync} from 'node:fs';
import {IDL} from '@icp-sdk/core/candid';
import {HttpAgent,Actor} from '@icp-sdk/core/agent';
import {history} from '../../simulation/history.mjs';
import assert from 'node:assert/strict';
const csv=readFileSync('sgm3/speed/rollouts.csv','utf8').trim().split('\n');
assert.equal(csv.shift(),'id,filed,decided,executed,failed,rollout_bp,yes,no,total,tally_time');
const rows=new Map(csv.map(line=>line.split(',').map(BigInt)).map(([id,...fields])=>[id,fields]));
assert.equal(rows.size,90);
assert.equal(csv.length,rows.size);
assert.ok(history.every(r=>rows.has(BigInt(r.id))));
const {Nat64,Opt,Record}=IDL;
const tally=Record({yes:Nat64,no:Nat64,total:Nat64,timestamp_seconds:Nat64});
const view=Record({id:Opt(Record({id:Nat64})),latest_tally:Opt(tally),
  proposal_timestamp_seconds:Nat64,decided_timestamp_seconds:Nat64,
  executed_timestamp_seconds:Nat64,failed_timestamp_seconds:Nat64});
const agent=await HttpAgent.create({host:'https://icp-api.io'});
const api=Actor.createActor(()=>IDL.Service({get_proposal_info:IDL.Func([Nat64],[Opt(view)],['query'])}),
  {canisterId:'rrkah-fqaaa-aaaaa-aaaaq-cai',agent});
const ids=process.argv.length>2?process.argv.slice(2).map(BigInt):[...rows.keys()];
assert.equal(ids.length,new Set(ids).size);
assert.ok(ids.every(i=>rows.has(i)));
const matched=[],unavailable=[],withoutTally=[],different=[];
for(let i=0;i<ids.length;i+=3){
  await Promise.all(ids.slice(i,i+3).map(async id=>{
    const [v]=await api.get_proposal_info(id);
    const t=v?.latest_tally[0];
    if(!v){unavailable.push(String(id));return}
    if(!t){withoutTally.push(String(id));return}
    assert.equal(v.id[0]?.id,id);
    const {proposal_timestamp_seconds:filed,decided_timestamp_seconds:decided,
           executed_timestamp_seconds:executed,failed_timestamp_seconds:failed}=v;
    const live=[filed,decided,executed,failed,t.yes,t.no,t.total,t.timestamp_seconds];
    const archived=rows.get(id).filter((_,j)=>j!==4);
    if(live.every((x,j)=>x===archived[j]))matched.push(String(id));
    else different.push(String(id));
  }));
  if((i+3)%15===0)console.log('Compared',i+3,'of',ids.length);
}
const stats={requested:ids.length,matched:matched.length,unavailable:unavailable.length,
  withoutTally:withoutTally.length,different:different.sort(),matchedIds:matched.sort()};
console.log(JSON.stringify(stats));
if(different.length||!matched.length)process.exitCode=1;
