import {readFileSync as read,writeFileSync as write,mkdirSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {fit} from './acquire.mjs';
import {simulator} from './authority.mjs';
import {matrix} from './learn.mjs';
const src='active55/',out='build/55/';
const seed=read(src+'SEED','utf8').trim();
const pool=matrix(JSON.parse(read(src+'pool-votes.json')).calls);
const {model,records}=fit(pool,simulator(JSON.parse(read(src+'pool.json'))),seed);
const input=pool.votes.flat().concat(pool.K.flat());
for(const {i,log} of records){
 input.push(i,log.length,...log.map(([q,a])=>q*2+a),...Array(6-log.length).fill(0));
}
const encode=data=>{
 const bytes=Buffer.alloc(data.length*4);
 data.forEach((x,i)=>bytes.writeInt32LE(x,i*4));
 return bytes;
};
mkdirSync(out,{recursive:true});
const raw=JSON.stringify({seed,records})+'\n';
if(existsSync(src+'training.json'))assert.equal(raw,read(src+'training.json','utf8'));
write(out+'training.json',raw);
write(out+'training.bin',encode(input));
write(out+'expected.bin',encode([...model.weights.flat(),...model.index,...model.labels,...model.costs]));
console.log('Verified transcripts',records.length,'queries',model.costs.reduce((a,b)=>a+b));
