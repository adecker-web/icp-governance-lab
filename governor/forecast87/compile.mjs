import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {save,hash} from './io.mjs';
import {forecast,serial,expTable,query} from './model.mjs';
import model from './model.json' with {type:'json'};
import data from './training.json' with {type:'json'};
import notes from './notes.json' with {type:'json'};
import input from './input.json' with {type:'json'};
import {probes} from './controls.mjs';
import {fit} from './train.mjs';
assert.deepEqual(fit(),model);
const tag=hash(JSON.stringify([data,notes,input,model]));
const wire=serial(tag,model,input.forward);
if(process.argv[2]==='pin'){
 save('manifest',{tag,checkpoint:hash(wire),wasm:hash(readFileSync('deploy/forecast87/forecast87.wasm'))});
}else{
 const lines=['module {'];
 const add=(name,type,value)=>lines.push(' public let '+name+':'+type+'='+JSON.stringify(value)+';');
 const blob=(name,rows)=>{
  const bytes=rows.flat();assert.ok(bytes.every(v=>Number.isInteger(v)&&v>=0&&v<256));
  lines.push(' public let '+name+':Blob="'+bytes.map(x=>'\\'+x.toString(16).padStart(2,'0')).join('')+'";');
 };
 data.forEach((a,i)=>blob(['fit','feedback','cal'][i],a.map(r=>[...r[2],r[3]])));
 blob('docs',model.documents);
 add('scale','[Nat]',expTable);add('tag','Text',tag);
 add('forward','[[Nat]]',input.forward.map(v=>query(v[2])));
 add('probes','[[Nat]]',probes);
 add('answers','[[[Nat]]]',probes.map(x=>forecast(model,x)));
 writeFileSync('build/87/Data.mo',lines.join('\n')+'\n}\n');
 writeFileSync('build/87/expected.txt',wire);
}
