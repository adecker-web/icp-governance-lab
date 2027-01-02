import assert from 'node:assert/strict';
import {lab,verify,replay} from '../blind122/api.mjs';
import {compare} from '../blind122/peer.mjs';
import {keys,run} from '../blind122/run.mjs';
import {names} from '../blind122/revision.mjs';
import {labels} from '../blind122/reader.mjs';
import {gradeSecond} from '../blind122/grading.mjs';
import {inspect,source,collisions} from '../blind122/evidence.mjs';
import {operation} from '../blind122/score.mjs';
import saved from '../blind122/opening.json' with {type:'json'};
assert.equal((await verify(saved)).id,lab);
assert.equal(saved.wire,await replay());
for(const edit of [{id:'rrkah-fqaaa-aaaaa-aaaaq-cai'},{wire:saved.wire.slice(0,-3)},{code:saved.proof},{proof:saved.code}])
 await assert.rejects(()=>verify({...saved,...edit}));
const a={id:lab,controllers:['A'],time:100};
const b={id:'b',controllers:['A','B'],time:101};
const c={id:'c',controllers:['B'],time:110};
assert.equal(compare([a,b,c]).controllerGroups,1);
assert.equal(compare([a,c]).controllerGroups,2);
assert.match(compare([a,c]).ownership,/Unverified/);
for(const bad of [[a,a],[b,a],[a,{...b,time:1000}],[a,{...b,controllers:[]}]])assert.throws(()=>compare(bad));
const {results:r,pb}=run();
assert.throws(()=>gradeSecond(pb,keys[1].toReversed()));
assert.throws(()=>gradeSecond(pb,keys[1].slice(1)));
assert.deepEqual(collisions().conflicts.map(g=>g.actions.map(([,ids])=>ids[0])),[[134921,138846],[137001,137083]]);
for(const [j,rows] of [r.first,r.second].entries()){
 const bank=j?names:labels;
 for(const [i,row] of rows.entries()){
  const id=row[0],actual=operation(keys[j][i]),guess=row[6]?bank[row[6]]:null;
  const obs=inspect(id,source(id),guess);
  assert.equal(obs.action,actual);
  assert.equal(obs.state,!guess?'no suggestion':guess===actual?'agrees':'conflict');
  assert.equal(row[8],obs.state==='agrees'?row[6]:0);
 }
}
for(const [u,v] of [[134921,138846],[137001,137083]]){
 assert.equal(source(u).title,source(v).title);
 assert.equal(inspect(u,source(v),'Motion').state,'unavailable');
 assert.equal(inspect(v,source(u),'Motion').state,'unavailable');
}
assert.equal(inspect(999999,{},'Motion').state,'unavailable');
console.log('Certified replay, control groups, filing substitutions and conflicts verified');
