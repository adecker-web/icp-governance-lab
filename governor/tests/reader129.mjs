import assert from 'node:assert/strict';
import {replay,verify,lab} from '../reader129/api.mjs';
import {compare} from '../reader129/peer.mjs';
import saved from '../reader129/opening.json' with {type:'json'};
assert.equal(await replay(),saved.wire);
assert.equal((await verify(saved)).id,lab);
for(const patch of [{id:'aaaaa-aa'},{wire:saved.wire+' '},{proof:saved.code},{proof:saved.proof.slice(0,120)}])
 await assert.rejects(()=>verify({...saved,...patch}));
const peers=[{id:lab,time:1,controllers:['a']},{id:'second',time:2,controllers:['a','b']},{id:'third',time:3,controllers:['b']}];
assert.equal(compare(peers).controllerGroups,1);
assert.throws(()=>compare([...peers,peers[0]]));
assert.throws(()=>compare([...peers,{id:'late',time:600,controllers:['z']}]));
assert.equal(compare([...peers,{id:'different',time:5,controllers:['d']}]).controllerGroups,2);
console.log('Certificate, invalid proofs and overlapping controllers verified');
