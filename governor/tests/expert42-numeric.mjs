import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {solve} from '../expert42/arithmetic.mjs';
let state=421337;
const pick=n=>((state=(Math.imul(state,1664525)+1013904223)>>>0)>>>8)%n;
const rows=Array.from({length:1000},()=>[
 1+pick(1000),1+pick(80000),2000,pick(1001),pick(1001),500,pick(501),pick(500),
 pick(1200),1+pick(120),500,500,pick(501),pick(501),21000+pick(190000),30+pick(30),pick(31),pick(45),
 250+pick(150),pick(230),2000,1900+pick(300),100+pick(100),
 ...Array.from({length:5},()=>pick(50)),...Array.from({length:10},()=>pick(9))
]);
const input=Buffer.from(Int32Array.from(rows.flat()).buffer);
const p=spawnSync('./build/42/numeric',[],{input});
assert.equal(p.status,0,String(p.stderr));
assert.equal(p.stdout.length,96000);
for(const [i,x] of rows.entries())for(let k=0;k<12;k++){
 assert.equal(p.stdout.readBigUInt64LE(8*(12*i+k)),BigInt(solve(k,x)));
}
console.log('12,000 numeric checks matched, with tool supplied. No language decisions in this test.');
