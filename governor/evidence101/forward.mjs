import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,existsSync,readdirSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {fingerprint} from '../experts90/forward.mjs';
import {digest} from '../bounded100/lock.mjs';
import {hash} from './io.mjs';
import {train} from './train.mjs';
import {verify,checkRecord} from './api.mjs';
import opening from './opening.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import basis from '../select88/basis.json' with {type:'json'};
import rows from './records.json' with {type:'json'};
const read=f=>JSON.parse(readFileSync(f)),pin=hash(readFileSync('evidence101/lock.json'));
export function table(doc,bounded,first){
 assert.ok(first.id===doc.id&&bounded.id===doc.id);
 assert.equal(first.source,doc.hash);
 assert.equal(first.version,doc.version);assert.equal(first.filed,doc.filed);
 assert.equal(bounded.source,doc.hash);assert.equal(bounded.policy,fixed.phase100);
 const score=first.values[0];
 assert.ok(Number.isInteger(score)&&score>=0&&score<=10000);
 // The original publisher already commits all decoder paths. Use the verified frozen score.
 return {id:doc.id,source:doc.hash,version:doc.version,lock:pin,rule:fixed.rule,phase100:fingerprint(bounded),
  memory:fixed.source['survival98/training.json'],lab:opening.id,module:pins.wasm,checkpoint:pins.checkpoint,
  trace:digest([basis.root,doc.hash,score])};
}
export function prepare(root='build'){
 assert.deepEqual(train(),fixed);
 const dir=root+'/100/out',out=root+'/101/out';
 const files=existsSync(dir)?readdirSync(dir):[];
 mkdirSync(out,{recursive:true});
 if(!files.length)return 0;
 const docs=new Map(cohort(read(root+'/88/new-files.json')).map(d=>[d.id,d]));
 for(const name of files){
  assert.match(name,/^[0-9]+\.json$/);
  const first=read(root+'/89/out/'+name).phase88,doc=docs.get(first.id);
  assert.ok(doc);assert.equal(name,first.id+'.json');
  const item=table(doc,read(dir+'/'+name),first);
  writeFileSync(out+'/'+name,JSON.stringify(item)+'\n',{flag:'wx'});
 }
 return files.length;
}
if(import.meta.main){
 await verify(opening);
 if(process.argv[2]==='smoke'){
  assert.deepEqual(train(),fixed);
  for(const r of rows)await checkRecord(r,opening.wire);
  console.log('Verified the Phase 101 policy, certificate and',rows.length,'historical records.');
 }else{
  assert.equal(process.argv[2],'prepare');
  console.log('Prepared Phase 101 comparisons',prepare());
 }
}
