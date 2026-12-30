import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {packet,enforce} from '../sgm/model.mjs';
import {original,fresh,final,transfer,replay,metrics,adapter} from '../sgm2/benchmark.mjs';
import {score,prompt,hash} from '../sgm2/frontier.mjs';
import {webHash,records,signed,pending} from '../sgm2/web.mjs';
import {stateSize,budget} from '../sgm2/storage.mjs';
import {load,opening} from '../sgm2/archive.mjs';
import {evaluate} from '../sgm2/score.mjs';
const train=file('sgm2/train.tsv','utf8').trimEnd().split('\n');
assert.equal(train.length,504);
assert.equal(new Set(train).size,504);
assert.ok(file('sgm2/train.tsv','utf8').startsWith(file('sgm/train.tsv','utf8')));
assert.equal(createHash('sha256').update(file('sgm2/adapter.csv')).digest('hex'),adapter);
const all=[original,fresh,final,transfer,replay];
assert.deepEqual(all.map(x=>x.length),[72,48,36,36,58]);
const cases=all.flat(),texts=new Set(train.map(l=>l.split('\t')[1]));
assert.equal(new Set(cases.map(r=>r.id)).size,cases.length);
for(const {input,a,b} of cases){
 assert.ok(!texts.has(packet(input).text));
 for(const v of [a,b])assert.equal(enforce(input,v.output).call,v.call);
}
assert.deepEqual(all.slice(0,-1).map(rows=>metrics(rows,'a').right),[66,43,28,29]);
assert.deepEqual(all.slice(0,-1).map(rows=>metrics(rows,'b').right),[72,48,36,33]);
assert.deepEqual(transfer.filter(r=>r.b.call==='Proceed'&&r.b.call!==r.expected).map(r=>r.id),['C17','C25','C35']);
assert.equal(metrics(transfer,'a').unsafe,2);
assert.equal(metrics(transfer,'b').unsafe,3);
assert.deepEqual(['a','b'].map(k=>[metrics(replay,k).caught,metrics(replay,k).extra,metrics(replay,k).deferred]),[[2,8,5],[2,0,0]]);
assert.equal(new Set(replay.filter(r=>r.reversed).map(r=>r.incident)).size,1);
const row=original[0],out=[0,0,0,0,0,0,50];
for(const [v,expected] of [[{failed:2},'Hold'],[{tests:[0,1,0,0,2]},'Hold'],[{tests:[0,0,0,2,0]},'Defer'],[{after:[1000,50000,16,1000,1500,20000]},'Hold'],[{line:'Unresolved regression'},'Hold']])
 assert.equal(enforce({...row.input,...v},out).call,expected);
assert.throws(()=>enforce(row.input,[0,0,0]));
assert.throws(()=>enforce({...row.input,line:'\tbad'},out));
const payload=JSON.parse(prompt.split('\n')[1]);
assert.deepEqual(payload,transfer.map(x=>({id:x.id,...packet(x.input)})));
assert.equal(file('sgm2/questions.txt','utf8'),prompt);
assert.equal(webHash,hash);
assert.deepEqual([...records.map(r=>r.provider),...pending].sort(),['ChatGPT','Claude','Gemini','Grok']);
for(const [i,r] of records.entries()){
 assert.equal(r.interface,'Signed-in web chat, single batch');
 assert.deepEqual(Object.keys(r).sort(),['answers','date','interface','model','promptSHA256','provider']);
 assert.deepEqual(Object.keys(r.answers),payload.map(x=>x.id));
 assert.deepEqual(signed[i],{...score(r),date:r.date});
 assert.match(r.date,/^\d{4}-\d{2}-\d{2}$/);
 assert.ok(!JSON.stringify(r).includes('@'));
}
assert.deepEqual(pending,[]);
assert.deepEqual(signed.map(s=>s.provider),['ChatGPT','Gemini','Claude','Grok']);
for(const result of signed){
 for(const m of [result.raw,result.final]){
  assert.deepEqual([m.right,m.held,m.proceed,m.deferred,m.unsafe],[36,19,9,8,0]);
 }
}
const mock={model:'Test only',provider:'Fixture',promptSHA256:hash,answers:Object.fromEntries(transfer.map(x=>[x.id,x.b.raw]))};
assert.deepEqual(score(mock).final,metrics(transfer,'b'));
assert.throws(()=>score({...mock,promptSHA256:'bad'}));
assert.throws(()=>score({...mock,answers:{}}));
assert.throws(()=>score({...mock,answers:{...mock.answers,C01:'Approve'}}));
assert.deepEqual(stateSize(Buffer.from('a40009011a4000000002a2000101000302','hex')),{count:9,bytes:2**30});
assert.throws(()=>stateSize(Buffer.from('a200050101','hex')));
assert.equal(budget({bytes:63*2**30},90,27).aboveReserve,false);
assert.equal(budget({bytes:62*2**30},90,27).aboveReserve,true);
assert.throws(()=>budget({bytes:0},90,27));
if(!process.argv.includes('--model-only')){
 const d=load(opening);
 assert.equal((await evaluate(d)).startup.length,3);
 for(const edit of [
   x=>x.lab.items[2].output[2]=0n,
   x=>x.lab.items[1].input.line='Different change',
   x=>x.lab.items[3].receipt[4]^=1,
   x=>x.lab.items.reverse(),
   x=>x.active.items[3].receipt[10]^=2,
   x=>x.lab.h.model=x.active.h.model]){
   const bad=structuredClone(d);edit(bad);await assert.rejects(()=>evaluate(bad));
 }
}
console.log('Checked training split, 250 predictions, all safety and external scoring tests, storage parser and budget boundary.');
