import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {cases} from '../equivalence74/cases.mjs';
import {normal,mismatch,resolve,query} from '../equivalence74/kernel.mjs';
import {replay} from '../equivalence74/replay.mjs';
import {verify} from '../equivalence74/api.mjs';
import {grade} from '../equivalence74/grade.mjs';
import {predict,fit,shape} from '../equivalence74/network.mjs';
import {hash} from '../equivalence74/io.mjs';
import predictions from '../equivalence74/predictions.json' with {type:'json'};
import labels from '../equivalence74/targets.json' with {type:'json'};
import t from '../equivalence74/training.json' with {type:'json'};
import opening from '../equivalence74/opening.json' with {type:'json'};
import pins from '../equivalence74/manifest.json' with {type:'json'};
import decoder from '../gen51/manifest.json' with {type:'json'};
const stored=name=>JSON.parse(read('equivalence74/'+name+'.json'));
const {audit,stats}=replay();
assert.deepEqual(stored('decisions'),audit);
assert.deepEqual(stored('results'),stats);
assert.deepEqual(stats.before,[0,225,639]);
assert.deepEqual(stats.after,[105,225,534]);
assert.equal(stats.remaining.length,4);
assert.ok(stats.remaining.every(s=>s.stops.join()==='0,1'));
assert.equal(stats.changes,1152);
assert.equal(stats.sameHere,1008);
assert.equal(stats.partial,2052);
assert.equal(stats.challengeCount,3767);
assert.equal(stats.vectors.vectors,59049);
for(let lo=0;lo<256;lo++)for(let hi=0;hi<256;hi++){
 const a={lo,hi},p=normal(a);
 assert.equal(mismatch(p,a),null);
 assert.equal(mismatch(p,{lo:lo^128,hi}),7);
 assert.equal(mismatch(p,{lo,hi:hi^1}),0);
}
const r=cases[0],q=query(r,[0,0,0]);
for(const proof of [null,{},[],[[]],[[27],[8]],[[8],[8,NaN]],[[8],Array(9).fill(8)],[[8],[-1]]]){
 assert.equal(resolve(r,{...q,proof})[1],2);
}
for(const facts of [null,[0,0],[0,0,0,0],[-1,0,0],[0,0,4]])assert.deepEqual(resolve(r,{...q,facts}),[2,2,5]);
assert.deepEqual(resolve(r,{...q,stop:1,proof:[]}),[1,1,6]);
assert.deepEqual(resolve(r,{...q,stop:1,examples:[]}),[1,1,5]);
assert.equal(pins.decoder,decoder.model);
assert.ok(await verify(opening)>0);
await assert.rejects(()=>verify({...opening,proof:opening.code}));
assert.equal(opening.id,predictions.lab);
const neural=fit(t),plain=fit(t,true),dims=shape(t);
assert.equal(hash(JSON.stringify([t,cases,neural])),pins.tag);
for(const {x,predictions:p} of predictions.rows){
 assert.equal(predict(neural.w,x,dims),p[0]);
 assert.equal(predict(plain.w,x.filter(i=>i<t.vocab.length||i===dims[0]-1),dims),p[1]);
}
assert.deepEqual(grade(predictions,labels),stored('language'));
console.log('Verified the archived checkpoint, both networks, 65,536 bound pairs, policy replay and title scores.');
