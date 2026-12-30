import {readFileSync as read} from 'node:fs';
import {infer,measured} from '../hybrid/wasm.mjs';
import {packet,transition} from '../rapid/core.mjs';
import assert from 'node:assert/strict';
const lines=read('build/8/model/build/p5/check.tsv','utf8').trim().split('\n');
assert.equal(lines.length,44);
const abc='abcd'.split('').map(s=>s.repeat(40));
let matched=0;
for(const bp of [0,1,5000,9999,10000]){
  const p={old:abc[0],next:abc[1],bp};
  for(const old of abc.slice(0,3))for(const next of abc){
    const q={old,next,bp:2000},t=transition(p,q);
    const result=infer('Review a Standard Engine transition.',packet(p,q));
    assert.equal(result.stance,t==='Compatible'?0:1);
    assert.ok(result.margin>=20);
  }
}
for(const [i,line] of lines.entries()){
 const [expected,a,b]=line.split('\t'),s=infer(a,b);
 const value=[s.risk,s.check,s.stance].join(' ');
 if(i<31){assert.equal(value,expected);assert.ok(s.margin>=20)}
 else if(expected===value)matched++;
}
assert.equal(matched,13);
console.log('31 canonical states passed and anonymous calls rejected. General probe matches',matched,'of 13.',measured());
