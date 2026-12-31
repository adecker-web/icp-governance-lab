import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {live,verify,id} from './api.mjs';
import {collect,evaluate,health,stringify,csv,rollouts} from './ledger.mjs';
import {verifyFeed} from './queue.mjs';
import {sha} from './kernel.mjs';
import {stamp} from '../preflight66/kernel.mjs';
import manifest from './manifest.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
import spec from './model.json' with {type:'json'};
const [,,mode,file]=process.argv;
assert.ok([undefined,'live','lab','verify'].includes(mode));
const hash=x=>sha(read('rehearse67/'+x,'utf8'));
assert.equal(await hash('model.json'),manifest.model);
assert.equal(await hash('Recovery.lean'),manifest.audit.digest);
assert.equal(await hash('archive.json'),spec.inputs);
const reference=await verify(opening);
assert.ok(reference.seen<spec.launch&&reference.rows.length===3&&reference.rows.every(r=>r.certified&&r.certified<spec.launch));
console.log('IC receipt',id,stamp(reference.rows[0].certified),reference.rows.length,'opening records');
if(mode==='lab'){
 const b=await live(opening);
 for(let j=0;j<spec.summary.length;j+=4)await Promise.all(spec.summary.slice(j,j+4).map(r=>b.audit(r.facts)));
 for(const redo of [0,1,31,61,62])await Promise.all([0,1,2].map(i=>b.simulate(128,190,redo,i)));
 console.log('Lab agreed with all 16 assessments and 15 recovery calculations',b.status);
}
if(mode==='live'||mode==='verify'){
 mkdirSync('build/67',{recursive:true});
 let packet;
 if(mode==='live'){
  const {result,status,evidence}=await collect();
  console.log(health(status,result),status);
  await verifyFeed();
  const lines=read('rehearse67/feed.txt','utf8').trim().split('\n');
  const liveLines=evidence.receipt.wire.trim().split('\n').slice(1).map(l=>l.slice(l.indexOf(' ')+1));
  assert.deepEqual(liveLines,lines.slice(0,liveLines.length));
  write('build/67/latest.json',stringify({opening,evidence,result}));
  write('build/67/records.csv',csv(result));write('build/67/rollouts.csv',rollouts(result));
  packet=JSON.parse(read('build/67/latest.json'));
 }else packet=JSON.parse(read(file));
 assert.deepEqual(packet.opening,opening);
 const r=await evaluate(packet.evidence);
 assert.deepEqual(packet.result,r);
 console.log(stamp(r.seen),r.records.length,'runs',r.missing.length,'pending',r.links.length,'rollouts');
}
