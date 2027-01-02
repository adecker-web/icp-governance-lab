import assert from 'node:assert/strict';
import {replay,verify,lab} from '../rebuild124/api.mjs';
import {compare} from '../rebuild124/peer.mjs';
import saved from '../rebuild124/opening.json' with {type:'json'};
import {sources,run} from '../rebuild124/run.mjs';
import {inputs} from '../rebuild124/model.mjs';
assert.equal(await replay(),saved.wire);
assert.equal((await verify(saved)).id,lab);
for(const patch of [{id:'aaaaa-aa'},{wire:saved.wire+' '},{proof:saved.code},{proof:saved.proof.slice(0,120)}])
 await assert.rejects(()=>verify({...saved,...patch}));
const peers=[{id:lab,time:1,controllers:['a']},{id:'second',time:2,controllers:['a','b']},{id:'third',time:3,controllers:['b']}];
assert.equal(compare(peers).controllerGroups,1);
assert.throws(()=>compare([...peers,peers[0]]));
assert.throws(()=>compare([...peers,{id:'late',time:600,controllers:['z']}]));
const {results}=run();
for(const mutation of [s=>s.programs.pop(),s=>s.programs.reverse()&&s.programs.push(s.programs[0]),
 s=>s.filings.reverse(),s=>s.observations.steps.splice(166,1),s=>s.scan.open++,
 s=>s.programs[0].exports.push(s.programs[0].exports[0]),s=>s.programs[0].digest='f'.repeat(64)]){
 const copy=structuredClone(sources);mutation(copy);assert.throws(()=>inputs(copy));
}
assert.equal(results.files.find(r=>r[0]===137919)[6],-1);
assert.equal(results.files.find(r=>r[0]===137920)[6],1);
console.log('Verified saved certificate, tampering, overlap and projection checks');
