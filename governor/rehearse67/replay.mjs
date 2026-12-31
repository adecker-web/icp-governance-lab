import {pair} from './execute.mjs';
import {replay} from '../impact65/kernel.mjs';
import {verify} from '../preflight66/api.mjs';
import opening from '../preflight66/opening.json' with {type:'json'};
import model from '../impact65/model.json' with {type:'json'};
import spec from '../preflight66/model.json' with {type:'json'};
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const sha=x=>createHash('sha256').update(x).digest('hex');
const {rows}=await verify(opening);
const ids=[...new Set(replay().map(r=>r.input[1]))];
const links=ids.map(i=>model.pairs[i-1]);
assert.equal(links.length,13);
const todo=[...rows.map(r=>[spec.base,r.revision]),...links];
const records=[];
for(const [base,next] of todo){
 console.log('Running pair',base,next);
 const r=await pair(base,next);
 assert.deepEqual(r.runs[0],r.runs[1]);
 records.push(r);
 console.log('Trace',sha(JSON.stringify(r)),r.runs[0].slice(0,2).map(arm=>arm[2][1]).join(' / '));
}
const text=JSON.stringify(records)+'\n';
write('build/67/archive.json',text);
console.log('TRACE67_DIGEST',sha(text));
console.log('TRACE67_ARCHIVE',gzipSync(text).toString('base64'));
if(existsSync('rehearse67/archive.json'))assert.equal(text,read('rehearse67/archive.json','utf8'));
