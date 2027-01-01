import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isDeepStrictEqual as same} from 'node:util';
import {cases,predict,digest} from '../interactions78/predict.mjs';
import {grade,before,index} from '../interactions78/grade.mjs';
import {fit,forecast} from '../interactions78/model.mjs';
import {guarded,explore,analyze} from '../interactions78/schedule.mjs';
import {ns,span} from '../transitions77/history.mjs';
import {verify} from '../interactions78/api.mjs';
const get=n=>JSON.parse(readFileSync('interactions78/'+n+'.json'));
await verify(get('opening'));
const all=cases(),training=get('training'),test=get('predictions'),model=get('model'),events=get('events'),records=get('observations');
const eligible=all.filter(r=>r.id<=141000&&!r.exclude&&index.get(r.id).filed+span<training.cutoff);
assert.equal(training.cutoff,Math.min(...all.filter(r=>r.id>141000).map(r=>index.get(r.id).filed)));
assert.deepEqual(eligible.map(r=>r.id),training.records.map(r=>r[0]));
for(const q of all){
 const r=index.get(q.id);
 if(before.get(q.id))assert.ok(BigInt(before.get(q.id).ns)<ns(r.filed));
 for(const id of q.pending)assert.ok(index.get(id).filed<r.filed);
}
for(const [i,[id,entry]] of training.records.entries()){
 assert.ok(BigInt(entry.ns)<=ns(index.get(id).filed+span));
 assert.deepEqual(training.data[i],[...eligible[i].x,Number(!same(eligible[i].target,entry.value))]);
}
assert.deepEqual(fit(training.data),model);
for(let k=0;k<4;k++)for(let g=0;g<16;g++)for(const p of [0,1]){
 const values=forecast(model,[k,g,p]);assert.equal(values.length,5);
 assert.ok(values.every(n=>Number.isInteger(n)&&n>=0&&n<=10000));
}
assert.deepEqual(predict(all),test);
assert.deepEqual(grade(test,{events,records}),get('results'));
const edit=structuredClone(test);edit.rows.find(q=>!q.exclude).risk[0]++;
assert.throws(()=>grade(edit,{events,records}));
const altered=structuredClone(events);altered[0][0]++;
assert.throws(()=>grade(test,{events:altered,records}));
const [focus]=get('results').overlap;
const q=all.find(q=>q.id===focus.id),w=events.find(r=>r[0]===focus.id),field=records[w[4][0]];
assert.deepEqual(q.ordered,field.value);
assert.equal(q.ordered.length,q.target.length);assert.notEqual(digest(q.target),digest(q.ordered));
assert.equal(q.summary.focal,2);assert.equal(q.summary.final,1);
assert.ok(guarded(q.bundle,false,false));assert.ok(guarded([[1],[1,2]],false,true));
assert.ok(guarded([[1],[1,2]],undefined,false));
assert.ok(guarded([[1],[1,2]],false,undefined));
assert.ok(guarded([],false,false));
assert.equal(analyze([[1],[1,2],[1,3],[1,4],[1,5]]).paths,65);
assert.deepEqual(explore([[1],[1,2],[1,3],[1,4],[1,5],[1,6]]),[]);
assert.deepEqual(explore([[1],[2,1,0,1]]),[[0,1],[1,1]]);
assert.deepEqual(explore([[1],[1,NaN]]),[]);
assert.deepEqual(explore([[1],[1,1.2]]),[]);
assert.deepEqual(explore([[1],[1,-1]]),[]);
assert.equal(get('safety').preserved,944776);
console.log('Forecast and observation replay, exact node identities, input limits, early cutoff, guard precedence and saved checkpoint passed.');
