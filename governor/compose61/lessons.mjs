import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {active,states,witness,observed,lesson,slot,vocab} from './source.mjs';
import assert from 'node:assert/strict';
const load=name=>JSON.parse(read(name+'.json'));
const old=load('repair60/language');
const lists=[load('critic59/language').held,load('critic59/stress'),old.practice,old.contrast,old.distant,load('compose61/language').practice];
const words=lists.flatMap(g=>Object.keys(vocab(g)).sort().map(s=>[s,vocab(g)[s]]));
assert.equal(words.length,640);
const examples=words.map(([s,y],i)=>{
 const t=y<6?witness[y]:observed(y,1,5);
 assert.equal(t,witness[y]);
 return {s,...lesson(slot(y),t,i)};
});
const transitions=[];
for(let op=6;op<10;op++)for(const a of states)for(const b of active){
 transitions.push({op,a,b,...lesson(2,observed(op,a,b),transitions.length)});
}
write('build/61/source.json',JSON.stringify({examples,transitions})+'\n');
