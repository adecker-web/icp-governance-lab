import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {hash,save} from './io.mjs';
import {train} from '../retrieval75/rank.mjs';
import {serialize,refTable} from './check.mjs';
import t from './training.json' with {type:'json'};
import models from './models.json' with {type:'json'};
import catalog from './index.json' with {type:'json'};
const tag=hash(JSON.stringify([t,catalog,models]));
const out=(file,x)=>write('build/76/'+file,x);
const state=serialize(tag,models.rank);
if(process.argv[2]==='pin'){
 save('manifest',{tag,checkpoint:hash(state),wasm:hash(read('deploy/grounded76/grounded.wasm')),decoder:t.decoder});
}else{
 mkdirSync('build/76',{recursive:true});
 assert.deepEqual(train(t.data),models.rank);
 const rows=t.data.map(q=>{
  const v=q.flat();assert.equal(v.length,271);assert.ok(v.every(x=>Number.isInteger(x)&&x>=0&&x<=16));
  return '"'+v.map(x=>String.fromCharCode(92)+x.toString(16).padStart(2,'0')).join('')+'"';
 });
 out('Data.mo','module {\n public let tag="'+tag+'";\n public let refs:[[Text]]='+JSON.stringify(refTable)+';\n public let rows:[Blob]=[\n'+rows.join(',\n')+'];\n}\n');
 out('expected.txt',state);
}
