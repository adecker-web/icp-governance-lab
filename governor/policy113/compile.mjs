import {readFileSync as file,writeFileSync as write} from 'node:fs';
import {createHash} from 'node:crypto';
import {fit} from './model.mjs';
import assert from 'node:assert/strict';
const hash=s=>createHash('sha256').update(s).digest('hex');
const root='build/113/',src='policy113/';
const seal=hash(file(src+'lock.json'));
const {rows,model}=JSON.parse(file(src+'lock.json')),data=JSON.parse(file(src+'vectors.json'));
const m=fit(data.train);
assert.equal(hash(JSON.stringify(m)),model);
if(process.argv[2]==='pin'){
 const checkpoint=hash(file(root+'expected.txt')),wasm=hash(file('deploy/policy113/policy113.wasm'));
 write(root+'manifest.json',JSON.stringify({seal,checkpoint,wasm})+'\n');
}else{
 const lines=['module {'];
 for(const [k,t,v] of [['seal','Text',seal],['keys','[Text]',rows.map(r=>r.key)],['lessons','[[Nat]]',data.train],
  ['flags','[[Nat]]',rows.map(r=>r.flags)],['tags','[[[Nat]]]',rows.map(r=>r.matrix)],['x','[[[Nat]]]',data.cases.map(r=>r.x)]]){
  lines.push(' public let '+k+':'+t+'='+JSON.stringify(v)+';');
 }
 write(root+'Data.mo',lines.join('\n')+'\n}\n');
 write(root+'expected.txt','SSGI113 '+seal+'\n'+m.map(r=>r.join(',')+'\n').join('')+rows.map(r=>r.key+' '+r.result.join(',')+'\n').join(''));
}
