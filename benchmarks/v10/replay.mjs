// No network calls. Validate the committed data and repeat the two training runs.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as read} from 'node:fs';
import {learn} from '../../governor/reader129/train.mjs';
import {run,sources} from '../../governor/reader129/run.mjs';
import {decide,serial,verdict} from '../../governor/reader129/model.mjs';
import {history,window} from '../../governor/reader129/horizon.mjs';
import {sets} from '../../governor/reader129/inputs.mjs';
import {engine,predict} from '../../governor/reader129/match.mjs';
const file=p=>read(new URL('../../governor/'+p,import.meta.url));
const json=p=>JSON.parse(file(p+'.json'));
const hash=b=>createHash('sha256').update(b).digest('hex');
const pin=json('reader129/manifest'),lock=json('reader129/lock');
assert.equal(pin.seal,hash(file('reader129/lock.json')));
for(const [p,h] of Object.entries(lock.files))assert.equal(hash(file(p)),h,p);
const {repo,git,nns,timeline,training}=sources;
assert.deepEqual(sets.map(s=>[s.fit.length,s.test.length]),[[130,87],[86,92]]);
assert.deepEqual([learn(0,git),learn(1,nns)],training);
assert.equal(git.model,nns.model);
const {grids,results}=run();
for(const [k,v] of Object.entries({sources,grids,results}))assert.equal(hash(JSON.stringify(v)),lock.inputs[k]);
assert.deepEqual(results,json('reader129/results'));
assert.equal(hash(serial(pin.seal,results)),pin.checkpoint);
for(const key of ['rev','note','words','id'])
 assert.equal(new Set(repo.cases.map(t=>JSON.stringify(t[key]))).size,repo.cases.length);
assert(sets[0].fit.every(t=>t.id>2000)&&sets[0].test.every(t=>t.id<=2000));
assert.deepEqual(repo.counts.map(t=>Object.values(t).reduce((a,b)=>a+b)),[1599,2000]);
const e=engine(0,git);
for(const [i,t] of results.files.entries()){
 const test=sets[0].test,x=test[i];
 const alt=test.slice(i+1).concat(test.slice(0,i)).find(y=>y.role===x.role);
 assert.deepEqual(t.slice(0,5),[x.id,alt.id,x.role,x.role,1]);
 const expected=predict(e,training[0].models,x,x);
 assert.deepEqual(expected,[t[7],t[9],t[11]]);
 // A changed role, hash or answer field cannot alter the score.
 assert.deepEqual(predict(e,training[0].models,{...x,role:99,rev:'none'},{...x,label:1}),expected);
 assert.equal(t[13],test.filter(z=>z.role===x.role).length);
 for(let k=0;k<3;k++){
  assert(t[14+k]>0&&t[14+k]<=t[13]);
  assert((t[14+k]===1)===(t[17+k]===t[0]));
  assert(test.some(y=>y.role===x.role&&y.id===t[17+k]));
 }
}
const prev=json('impact128/results');
for(const [rows,old] of [[results.tests,prev.files],[results.extra,prev.extra]]){
 assert.deepEqual(rows.map(t=>[...t.slice(0,9),...t.slice(-2)]),old);
}
const {summary:s}=results;
assert.deepEqual(s[2],[87,66,21,0,30,13,30,30]);
assert.deepEqual(s[14],[173,109,4041312056,3201191733,3279616341]);
assert.deepEqual(s[15],[0,0]);
const changed=structuredClone(s);
changed[2][6]=44;changed[5][4]=44;
assert.deepEqual(verdict(changed,changed.slice(11,14)),[1,1]);
changed[13][0]=0;
assert.deepEqual(verdict(changed,changed.slice(11,14)),[0,1]);
assert.equal(timeline.rows.length,228);
assert.equal(new Set(timeline.rows.map(t=>t[0])).size,timeline.rows.length);
for(const [id,area,filed,end,signal,event,next,,,,,,,latest,...p] of results.paths){
 assert(end>filed&&latest<filed&&end+window<=timeline.cut);
 assert([0,1].includes(signal)&&event===Number(next!==0));
 assert(p.length===3&&p.every(v=>Number.isInteger(v)&&v>=0&&v<=10000));
 const partial=history({cut:timeline.cut,rows:timeline.rows.filter(r=>r[2]<=filed&&(!r[3]||r[3]<filed||r[0]===id))});
 const earlier=partial.sample.find(r=>r[0]===id);
 // Hiding every later execution may change the answer, never the estimate.
 assert.deepEqual(earlier.slice(7),results.paths.find(r=>r[0]===id).slice(7,14));
}
for(const a of [-1,0,1])for(const b of [-1,0,1])for(const c of [-1,0,1])for(const r of [0,1])
 assert.deepEqual(decide(a,b,c,r),[Math.min(a,b,c),Math.min(a,b,c,r)]);
console.log('Phase 129 reproduced both fits, fixed queues, rankings and 173 forecasts with subsequent outcomes hidden.');
