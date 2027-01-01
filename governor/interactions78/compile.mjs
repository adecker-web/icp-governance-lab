import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {hash,save} from './io.mjs';
import {fit,serialize} from './model.mjs';
import training from './training.json' with {type:'json'};
import model from './model.json' with {type:'json'};
import sources from '../transitions77/sources.json' with {type:'json'};
import encoded from './encoded.json' with {type:'json'};
const tag=hash(JSON.stringify([training,model,sources,encoded]));
const state=serialize(tag,model);
if(process.argv[2]==='pin'){
 save('manifest',{tag,checkpoint:hash(state),wasm:hash(read('deploy/interactions78/interactions78.wasm'))});
}else{
 mkdirSync('build/78',{recursive:true});
 assert.deepEqual(fit(training.data),model);
 write('build/78/Data.mo','module {\n public let tag="'+tag+'";\n public let rows:[[Nat]]='+JSON.stringify(training.data)+';\n}\n');
 write('build/78/expected.txt',state);
}
