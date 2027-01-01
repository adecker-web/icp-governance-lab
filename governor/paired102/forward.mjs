import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,existsSync,readdirSync} from 'node:fs';
import {cohort} from '../select88/forward.mjs';
import {fingerprint} from '../experts90/forward.mjs';
import {hash} from './io.mjs';
import {train} from './train.mjs';
import {verify,checkRecord} from './api.mjs';
import opening from './opening.json' with {type:'json'};
import pins from './manifest.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import rows from './records.json' with {type:'json'};
const read=f=>JSON.parse(readFileSync(f)),pin=hash(readFileSync('paired102/lock.json'));
export function table(doc,verified){
 assert.equal(verified.id,doc.id);
 assert.equal(verified.source,doc.hash);
 assert.equal(verified.version,doc.version);
 assert.equal(verified.rule,fixed.phase101);
 assert.equal(fixed.rule,pins.rule);
 return {id:doc.id,source:doc.hash,version:doc.version,lock:pin,rule:fixed.rule,phase101:fingerprint(verified),
  memory:fixed.memory,lab:opening.id,module:pins.wasm,checkpoint:pins.checkpoint};
}
export function prepare(root='build'){
 assert.deepEqual(train(),fixed);
 const dir=root+'/101/out',out=root+'/102/out';
 const files=existsSync(dir)?readdirSync(dir):[];
 mkdirSync(out,{recursive:true});
 if(!files.length)return 0;
 const docs=new Map(cohort(read(root+'/88/new-files.json')).map(d=>[d.id,d]));
 for(const name of files){
  assert.match(name,/^[0-9]+\.json$/);
  const first=read(root+'/89/out/'+name).phase88,doc=docs.get(first.id);
  assert.ok(doc);assert.equal(name,first.id+'.json');
  const item=table(doc,read(dir+'/'+name));
  writeFileSync(out+'/'+name,JSON.stringify(item)+'\n',{flag:'wx'});
 }
 return files.length;
}
if(import.meta.main){
 await verify(opening);
 if(process.argv[2]==='smoke'){
  assert.deepEqual(train(),fixed);
  for(const r of rows)await checkRecord(r,opening.wire);
  console.log('Verified the Phase 102 policy, certificate and',rows.length,'historical records.');
 }else{
  assert.equal(process.argv[2],'prepare');
  console.log('Prepared Phase 102 comparisons',prepare());
 }
}
