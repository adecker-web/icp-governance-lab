import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,existsSync as exists} from 'node:fs';
import {createHash} from 'node:crypto';
import spec from './model.json' with {type:'json'};
import {DAY,WEEK,score,predict,issue,date} from './kernel.mjs';
for(const [k,file] of [['daily','outlook64/daily.json'],['frame','predict/frame.csv'],['context','outlook64/context.json']])
 assert.equal(createHash('sha256').update(read(file)).digest('hex'),spec[k]);
const tests=[];
for(const r of spec.rows.filter(r=>r[0]>=Date.UTC(2026,9,2)/1000)){
 const [start,m]=r,x=r.slice(2,14),y=r.slice(14);
 const result=predict(start,m,x);
 const frozen=spec.rows.filter(v=>v[0]+WEEK<=start-3*DAY);
 assert.deepEqual(result,predict(start,m,x,frozen));
 assert.ok(frozen.every(v=>v[0]!==start));
 y.push(y[5]-y[4]);
 tests.push({start,result,y});
}
assert.equal(tests.length,12);
assert.equal(date(tests.at(-1).start),'2026-12-18');
const report={tests,summary:score(tests)};
const buf=JSON.stringify(report)+'\n';
write('build/64/replay.json',buf);
if(exists('outlook64/replay.json'))assert.equal(buf,read('outlook64/replay.json','utf8'));
console.log('12-week historical test',report.summary);
const first=issue(0,spec.opening);
console.log('Opening calculation',first.forecast,first.ranges);
