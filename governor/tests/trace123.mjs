import assert from 'node:assert/strict';
import {replay,verify,lab} from '../trace123/api.mjs';
import {snapshot,checkAll} from '../trace123/proof.mjs';
import {sources,run} from '../trace123/run.mjs';
import {inputs,preflight,publication,transition} from '../trace123/model.mjs';
import {compare} from '../trace123/peer.mjs';
import saved from '../trace123/opening.json' with {type:'json'};
import {train} from '../trace123/reader.mjs';
import proofs from '../trace123/proofs.json' with {type:'json'};
import {agent} from '../challenge69/control.mjs';
import {decode} from '../trace123/service.mjs';
const {results}=run();
assert.equal(await replay(),saved.wire);
assert.equal((await verify(saved)).id,lab);
for(const x of [{id:'aaaaa-aa'},{wire:saved.wire+' '},{proof:saved.code},{proof:saved.proof.slice(0,120)}]){
 await assert.rejects(()=>verify({...saved,...x}));
}
assert.equal(await checkAll(),50);
const a=await agent();
await assert.rejects(()=>snapshot(5,a,proofs[0]));
await assert.rejects(()=>snapshot(1,a,proofs[1].slice(20)));
const {filings:F,observations:o}=sources;
assert.equal(o.initialLength,195);
assert.equal(o.steps.length,197);
const before=structuredClone(sources);
before.history.status.forEach(v=>v[1]=v[1]==='REJECTED'?'EXECUTED':'REJECTED');
before.observations.programs.forEach(r=>r.library=null);
assert.deepEqual(inputs(before).programs.map(r=>r.slice(0,6)),run().grids.programs.map(r=>r.slice(0,6)));
assert.throws(()=>decode(Uint8Array.of(0)));
for(const corrupt of [s=>s.observations.machines.reverse(),s=>s.observations.sample.reverse(),
 s=>s.filings.reverse(),s=>s.observations.steps[0].pop(),s=>s.observations.programs.shift(),
 s=>s.observations.dir.members.pop(),s=>s.history.status.reverse()]){
 const copy=structuredClone(sources);corrupt(copy);assert.throws(()=>inputs(copy));
}
const lookup=id=>results.files.find(r=>r[0]===id);
assert.equal(lookup(137919)[11],1);
assert.equal(lookup(137919)[6],-1);
assert.equal(lookup(137920)[8],167);
assert.equal(lookup(138998)[7],0);
assert.equal(lookup(138998)[8],0);
for(const id of [144846,144847])assert(lookup(id)[8]>=o.initialLength);
const i=F.findIndex(f=>f.id===137919),f=F[i],n=o.programs[i].nns;
assert.equal(publication(f,o.programs[i].library),-1);
assert.deepEqual(preflight(f,n,sources.releases[i]),[1,-1,-1]);
assert.deepEqual(preflight(f,null,sources.releases[i]),[0,-1,-1]);
assert.deepEqual(transition(f,o.steps),[0,0]);
assert.equal(train([f,{...f,role:3}])(f.title),0);
assert.equal(train(F)('completely different motion'),0);
const sample=[{id:lab,time:1,controllers:['a']},{id:'other',time:21,controllers:['a']}];
assert.equal(compare(sample).controllerGroups,1);
assert.throws(()=>compare([sample[0],sample[0]]));
assert.throws(()=>compare([sample[0],{...sample[1],time:155}]));
console.log('50 IC certificates, source identity, ordering, time bounds and shared control checked.');
