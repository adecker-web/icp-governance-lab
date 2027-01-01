import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {hash,save} from './io.mjs';
import {train,serialize} from './rank.mjs';
import t from './training.json' with {type:'json'};
import models from './models.json' with {type:'json'};
import catalog from './catalog.json' with {type:'json'};
const tag=hash(JSON.stringify([t,catalog,models]));
const out=(file,x)=>write('build/75/'+file,x);
const state=serialize(tag,models.rank);
if(process.argv[2]==='pin'){
 save('manifest',{tag,checkpoint:hash(state),wasm:hash(read('deploy/retrieval75/retrieval.wasm')),decoder:t.decoder});
}else{
 mkdirSync('build/75',{recursive:true});
 assert.deepEqual(train(t.data),models.rank);
 const rows=t.data.map(q=>{
  const v=q.flat();assert.equal(v.length,271);assert.ok(v.every(x=>Number.isInteger(x)&&x>=0&&x<=16));
  return '"'+v.map(x=>String.fromCharCode(92)+x.toString(16).padStart(2,'0')).join('')+'"';
 });
 out('Data.mo','module {\n public let tag="'+tag+'";\n public let rows:[Blob]=[\n'+rows.join(',\n')+'];\n}\n');
 out('expected.txt',state);
}
