import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {shape,fit,serialize} from './network.mjs';
import {cases} from './cases.mjs';
import {hash,save,load} from './io.mjs';
import t from './training.json' with {type:'json'};
import decoder from '../gen51/manifest.json' with {type:'json'};
const output=(file,content)=>write('build/74/'+file,content);
mkdirSync('build/74',{recursive:true});
if(process.argv[2]==='pin'){
 save('manifest',{...load('pins'),wasm:hash(read('deploy/equivalence74/equivalence.wasm'))});
}else{
 const [width,count]=shape(t);
 const lessons=t.lessons.map(([i,y])=>'('+JSON.stringify(t.lines[i].x)+','+y+')');
 const model=fit(t);
 const tag=hash(JSON.stringify([t,cases,model]));
 const rows=cases.map(({text,forms,examples,v})=>{
  assert.match(text,/^[a-zA-Z ().]+$/);
  return '{text='+JSON.stringify(text)+';forms='+JSON.stringify(forms)+';examples='+JSON.stringify(examples)+';v='+JSON.stringify(v)+'}';
 });
 output('Data.mo',[
  'import N "../../equivalence74/Network";import C "../../equivalence74/Check";module {',
  'public let tag="'+tag+'";public let width='+width+';public let count='+count+';',
  'public let training:[N.Lesson]=['+lessons.join(',\n')+'];',
  'public let cases:[C.Row]=['+rows.join(',\n')+'];','};',''
 ].join('\n'));
 save('model',model);
 const state=serialize(tag,model);
 output('expected.txt',state);
 save('pins',{tag,checkpoint:hash(state),decoder:decoder.model});
}
