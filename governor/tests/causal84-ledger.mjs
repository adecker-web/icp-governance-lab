import assert from 'node:assert/strict';
import {parse} from '../causal84/api.mjs';
import {serialize,review} from '../causal84/head.mjs';
import mature from '../causal84/mature.json' with {type:'json'};
import lock from '../causal84/lock.json' with {type:'json'};
import settings from '../forward79/model.json' with {type:'json'};
import pins from '../causal84/manifest.json' with {type:'json'};
const header=serialize(pins.tag,lock.model.concat(mature.model));
const flags=[1,2,20,0,0,0],packet=[flags,[1],[1,2],[1]];
const make=(packet,answers=review(mature.model,packet),info=[7,90,100,120,170,0])=>
 [info,...packet,...answers].map(v=>v.join(',')).join('|')+'\n';
const open=(row,n=1,seen=123)=>parse(header+'91,121,1,0,0,'+n+','+settings.close+'\n'+row,seen);
assert.ok(open(make(packet)).healthy);
assert.ok(!open('',0,500).healthy);
assert.throws(()=>open(make(packet)+make(packet),2));
assert.throws(()=>open(make(packet,undefined,[7,90,100,120,120,0])));
for(const i of [2,3,4,5]){
 const copy=structuredClone(packet);copy[0][i]=i===2?121:1;
 assert.throws(()=>open(make(copy)));
}
const wrong=structuredClone(review(mature.model,packet));wrong[3][4]++;
assert.throws(()=>open(make(packet,wrong)));
assert.throws(()=>open(''));
console.log('Rejected stale, held, competing, duplicated, altered and expired entries');
