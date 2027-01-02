import assert from 'node:assert/strict';
import {replay,verify,lab} from '../watch125/api.mjs';
import {compare} from '../watch125/peer.mjs';
import saved from '../watch125/opening.json' with {type:'json'};
import {network} from '../watch125/nns.mjs';
import {observe} from '../watch125/procedure.mjs';
import {sources} from '../watch125/run.mjs';
assert.equal(typeof network,'function');
assert.equal(await replay(),saved.wire);
assert.equal((await verify(saved)).id,lab);
for(const patch of [{id:'aaaaa-aa'},{wire:saved.wire+' '},{proof:saved.code},{proof:saved.proof.slice(0,120)}])
 await assert.rejects(()=>verify({...saved,...patch}));
const peers=[{id:lab,time:1,controllers:['a']},{id:'second',time:2,controllers:['a','b']},{id:'third',time:3,controllers:['b']}];
assert.equal(compare(peers).controllerGroups,1);
assert.throws(()=>compare([...peers,peers[0]]));
assert.throws(()=>compare([...peers,{id:'late',time:600,controllers:['z']}]));
assert.equal(compare([...peers,{id:'different',time:5,controllers:['d']}]).controllerGroups,2);
const p={...sources.history[6],status:1,decided:0},now=p.opened*1000+3000,stamp=id=>({proposal:{...p,id},signed:now-5,arrived:now-1});
const api={open:async()=>({head:p.id,ids:[p.id,p.id-1,p.id-2]}),stamped:async id=>{
 if(id===p.id-2)throw Error('Unavailable');
 const row=stamp(id);if(id===p.id-1)row.proposal.kind='Motion';return row;
},latest:async()=>sources.observations.steps[194],difference:async(_,prior)=>{
 assert.equal(prior,sources.observations.steps[194][0]);return {prior,addedCount:2};
}};
const ref=async()=>new Map([[p.revision,'refs/heads/master']]);
const report=await observe(api,ref,{},()=>now);
assert.deepEqual(report.rows.map(r=>r.state),['selected','Motion','read-unavailable']);
assert.equal(report.rows[0].methods.addedCount,2);
const empty=await observe({...api,difference:async()=>{throw Error('Missing')}},ref,{},()=>now);
assert.equal(empty.rows[0].methods,null);
const mismatch=await observe(api,ref,{[p.id]:{payload:p.digest,description:p.description}},()=>now);
assert.equal(mismatch.rows[0].state,'identity-changed');
assert.equal(mismatch.task,null);
console.log('Verified archived certificate, invalid proofs, controller overlap, action types and unavailable evidence');
