import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {serial} from './serial.mjs';
import {hash,save} from './io.mjs';
import fixed from './lock.json' with {type:'json'};
import {group} from './records.mjs';
import {notes} from './memory.mjs';
import prior from '../bounded100/lock.json' with {type:'json'};
import inputs from '../survival98/input.json' with {type:'json'};
import data from '../bounded100/report.json' with {type:'json'};
import {grade} from '../bounded100/grade.mjs';
import native from './native.json' with {type:'json'};
import wasm from './wasm.json' with {type:'json'};
import decoder from '../select88/decoder.json' with {type:'json'};
const read=n=>readFileSync(n);
if(process.argv[2]==='pin'){
 const w=read('build/101/expected.txt');
 save('manifest',{rule:fixed.rule,checkpoint:hash(w),wasm:hash(read('deploy/evidence101/evidence101.wasm'))});
}else{
 assert.deepEqual(grade(),data);
 const origins=[...inputs.fresh,...inputs.replay];
 assert.equal(native.length,25);assert.equal(wasm.rows.length,25);
 for(const {id} of origins){
  const cpu=native.find(v=>v.id===id),cross=wasm.rows.find(v=>v.id===id);
  assert.ok(cross.identical&&cross.bytes===cpu.bytes);
  assert.deepEqual(cross.logits,cpu.logits);
  assert.equal(cpu.score,decoder.probabilities.find(v=>v[0]===id)[1]);
 }
 const records=data.rows.flatMap(a=>group(fixed,notes,origins.find(r=>r.id===a.id),a,
  native.find(v=>v.id===a.id).bytes,prior.rows.find(v=>v.id===a.id).policy));
 assert.equal(records.length,94);assert.equal(new Set(records.map(r=>r.key)).size,records.length);
 save('records',records);
 const wire=serial(fixed.rule,fixed.trained.robust,records);
 const lines=['module {'];
 for(const [key,type,value] of [
  ['lessons','[[Nat]]',fixed.data.lessons],['keys','[Text]',records.map(r=>r.key)],
  ['rows','[[Nat]]',records.map(r=>r.x)],['rule','Text',fixed.rule]]){
  lines.push(' public let '+key+':'+type+'='+JSON.stringify(value)+';');
 }
 writeFileSync('build/101/Data.mo',lines.join('\n')+'\n}\n');
 writeFileSync('build/101/expected.txt',wire);
}
