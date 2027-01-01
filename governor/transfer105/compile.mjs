import {readFileSync,writeFileSync} from 'node:fs';
import {serial} from './serial.mjs';
import {hash,save} from './io.mjs';
import fixed from './lock.json' with {type:'json'};
import data from './input.json' with {type:'json'};
import records from './records.json' with {type:'json'};
if(process.argv[2]==='pin'){
 save('manifest',{rule:fixed.rule,checkpoint:hash(readFileSync('build/105/expected.txt')),
  wasm:hash(readFileSync('deploy/transfer105/transfer105.wasm'))});
}else{
 const lines=['module {'];
 for(const [key,type,value] of [
  ['lessons','[[Nat]]',data.train.map(v=>v.code)],['keys','[Text]',records.map(r=>r.key)],
  ['rows','[[Nat]]',records.map(r=>r.x)],['rule','Text',fixed.rule]]){
  lines.push(' public let '+key+':'+type+'='+JSON.stringify(value)+';');
 }
 writeFileSync('build/105/Data.mo',lines.join('\n')+'\n}\n');
 writeFileSync('build/105/expected.txt',serial(fixed,records));
}
