import {readFileSync,writeFileSync} from 'node:fs';
import {serial} from './serial.mjs';
import {hash,save} from './io.mjs';
import fixed from './lock.json' with {type:'json'};
import data from "../dissent110/input.json" with {type:"json"};
import {at,burn} from "./lessons.mjs";
import records from './records.json' with {type:'json'};
if(process.argv[2]==='pin'){
 save('manifest',{rule:fixed.rule,checkpoint:hash(readFileSync('build/111/expected.txt')),
  wasm:hash(readFileSync('deploy/counsel111/counsel111.wasm'))});
}else{
 const lines=['module {'];
 for(const [key,type,value] of [
  ['pairs','[[Nat]]',fixed.selected.flatMap(([i])=>at(i))],['burn','[Nat]',burn],
  ['lessons','[[Nat]]',data.train.map(v=>v.code)],['archive','[[Nat]]',data.archive],['keys','[Text]',records.map(r=>r.key)],
  ['rows','[[Nat]]',records.map(r=>r.x)],['rule','Text',fixed.rule]]){
  lines.push(' public let '+key+':'+type+'='+JSON.stringify(value)+';');
 }
 writeFileSync('build/111/Data.mo',lines.join('\n')+'\n}\n');
 writeFileSync('build/111/expected.txt',serial(fixed,records));
}
