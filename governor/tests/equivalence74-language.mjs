import assert from 'node:assert/strict';
import {grade} from '../equivalence74/grade.mjs';
import {methods,baselines} from '../equivalence74/controls.mjs';
import {clean,terms} from '../equivalence74/features.mjs';
import t from '../equivalence74/training.json' with {type:'json'};
import {hash} from '../equivalence74/io.mjs';
import {fit,shape,input,predict} from '../equivalence74/network.mjs';
import model from '../equivalence74/model.json' with {type:'json'};
assert.deepEqual(fit(t),model);
assert.equal(clean('UPGRADE X to a7c0351ce.'),clean('Upgrade X to a2accffda'));
const fn=baselines(t);
for(const [i,y] of t.lessons){
 const r=t.lines[i];
 assert.equal(fn(r,'',t.hashes[i])[1],y);
 assert.equal(predict(model.w,input(r,shape(t)[0],false),shape(t)),y);
}
const name='upgrade the archive canister';
assert.equal(t.labels[fn({lexical:[],terms:terms(name)},name,hash(name))[3]],'InstallCode');
const p={methods,window:{lo:142001,hi:142800,excluded:[142800],missing:Array.from({length:794},(_,i)=>142006+i)},
 rows:[{digest:t.hashes[0],predictions:methods.map(()=>1)},{digest:'new',predictions:[0,1,1,-1,0,1,1]},
 {digest:'unseen',predictions:methods.map(()=>-1)}],
 proposals:[[142001,'',0,'known'],[142002,'',1,'primary'],[142003,'',1,'repeat'],[142004,'',2,'primary'],[142005,'',-1,'empty']]};
const keys=p.proposals.map(([id],i)=>[id,[t.labels[1],t.labels[0],t.labels[1],'Other',t.labels[2]][i]]);
const s=grade(p,keys);
assert.deepEqual([s.primary.n,s.primary.unseen,s.all.n,s.conflicting,s.decoderGain,s.neuralLead],[2,1,5,1,true,false]);
assert.deepEqual(s.primary.scores.exact,{correct:0,abstain:2,neuralOnly:1,otherOnly:0});
assert.equal(s.all.scores.plain.otherOnly,1);
assert.equal(s.all.scores.neural.correct,2);
assert.throws(()=>grade(p,keys.slice(1)));
assert.throws(()=>grade(p,keys.slice().reverse()));
console.log('Training, tie, ablation, duplicate, unknown-class and missing-title tests passed.');
