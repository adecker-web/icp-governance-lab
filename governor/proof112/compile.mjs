import {readFileSync,writeFileSync} from 'node:fs';
import {serial} from './serial.mjs';
import {hash,save} from './io.mjs';
import fixed from './lock.json' with {type:'json'};
import data from "../dissent110/input.json" with {type:"json"};
import {vectors} from './router.mjs';
import inputs from './archive.json' with {type:'json'};
import records from './records.json' with {type:'json'};
if(process.argv[2]==='pin'){
 save('manifest',{rule:fixed.rule,checkpoint:hash(readFileSync('build/112/expected.txt')),
  wasm:hash(readFileSync('deploy/proof112/proof112.wasm'))});
}else{
 const lines=['module {'];
 for(const [key,type,value] of [
  ['groups','[[[Nat]]]',fixed.ids.map(g=>g.map(i=>vectors.get(i)))],
  ['sources','[[[Nat]]]',inputs.rows.map(r=>r.packet)],
  ['features','[[Nat]]',inputs.rows.map(r=>vectors.get(r.packet[0][0]))],
  ['motions','[[Nat]]',fixed.motions],
  ['lessons','[[Nat]]',data.train.map(v=>v.code)],['archive','[[Nat]]',data.archive],['keys','[Text]',records.map(r=>r.key)],
  ['rows','[[Nat]]',records.map(r=>r.x)],['rule','Text',fixed.rule]]){
  lines.push(' public let '+key+':'+type+'='+JSON.stringify(value)+';');
 }
 writeFileSync('build/112/Data.mo',lines.join('\n')+'\n}\n');
 writeFileSync('build/112/expected.txt',serial(fixed,records));
}
