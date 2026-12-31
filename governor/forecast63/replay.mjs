import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,existsSync as exists} from 'node:fs';
import {createHash} from 'node:crypto';
import spec from './model.json' with {type:'json'};
import {qualifies,context,predict,bin,scores,horizons,DAY} from './kernel.mjs';
const src='forecast63/',out='build/63/';
const sha=b=>createHash('sha256').update(b).digest('hex');
const file=read(src+'filings.csv');
assert.equal(sha(file),spec.history);
assert.equal(sha(read(src+'retained.json')),spec.retained);
const names=Object.entries(spec.labels);
const data=file.toString().trimEnd().split('\n').slice(1).map(line=>{
 const [id,time,topic]=line.split(',');
 const k=Number(names.find(([,s])=>s===topic)[0]);
 assert.notEqual(k,1);return {id:+id,time:+time,topic:k};
});
assert.equal(data.length,4260);
for(const [i,row] of data.entries())if(i){
 assert.ok(row.id>data[i-1].id&&row.time>=data[i-1].time);
}
const stamp=(m,d)=>Date.UTC(2026,m-1,d,19)/1000;
function point(issued,k){
 const observed=data.filter(r=>r.time<=issued);
 const last=observed.at(-1),prior=observed.findLast(r=>qualifies(k,r.topic));
 return {issued,k,latest:last.id,prior:prior.id,x:context(k,issued,prior.time,last.topic)};
}
function outcome(row){
 const next=data.find(q=>q.time>row.issued&&qualifies(row.k,q.topic)&&q.time<=row.issued+7*DAY);
 const y=next?bin(next.time-row.issued):4;
 return {...row,first:next?.id??0,y,outcomes:horizons.map((_,i)=>({value:Number(y<=i)}))};
}
const fit=[];
for(let t=stamp(3,16);t<=stamp(9,23);t+=DAY)for(const k of [0,1]){
 const row=outcome(point(t,k));fit.push([...row.x,row.y]);
}
assert.deepEqual(fit,spec.examples);
const rows=[],settled=[];
for(let t=stamp(10,1);t<=stamp(12,21);t+=DAY){
 assert.ok(t+7*DAY<=data.at(-1).time);
 for(const r of rows.filter(q=>q.issued+7*DAY===t))settled.push([...r.x,outcome(r).y]);
 for(const k of [0,1]){
  const r=point(t,k);
  const probs=predict(r.x,settled);
  rows.push({...r,probs,observed:settled.length/2});
 }
}
assert.equal(rows.length,164);
const resolved=rows.map(outcome);
const report={start:rows[0].issued,end:rows.at(-1).issued,training:fit.length,rows:rows.length,
              digest:sha(JSON.stringify(resolved)),scores:scores(resolved)};
const raw=JSON.stringify(report)+'\n';
if(exists(src+'report.json'))assert.equal(read(src+'report.json','utf8'),raw);
write(out+'report.json',raw);
write(out+'replay.json',JSON.stringify(resolved)+'\n');
console.log('Replay',report.digest,report.scores.map(q=>q.map(z=>z.mean)));
for(const q of report.scores)console.log('Adaptive',q[0].times);
