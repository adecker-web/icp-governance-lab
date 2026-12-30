import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {infer,measured} from '../predict/wasm.mjs';
let matched=0;
const lines=read('build/9/model/build/p5/check.tsv','utf8').trim().split('\n');
assert.equal(lines.length,21);
for(const [i,line] of lines.entries()){
 const [expected,a,b]=line.split('\t');
 const s=infer(a,b);
 if([s.risk,s.check,s.stance].join(' ')===expected)matched++;
 else console.log('Unmatched scenario',i,expected,s);
 if(i===15||i===17)assert.notEqual(s.stance,0);
}
console.log('Critic rubric matches',matched,'of 21, anonymous requests rejected',measured());
assert.ok(matched>=18);
