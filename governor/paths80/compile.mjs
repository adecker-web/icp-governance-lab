import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {hash,save} from './io.mjs';
import {fit,serialize} from './model.mjs';
import training from './training.json' with {type:'json'};
import model from './model.json' with {type:'json'};
import flows from '../impact65/model.json' with {type:'json'};
const tag=hash(JSON.stringify([training,model,flows.annual]));
const state=serialize(tag,model);
if(process.argv[2]==='pin'){
 save('manifest',{tag,checkpoint:hash(state),wasm:hash(read('deploy/paths80/paths80.wasm'))});
}else{
 mkdirSync('build/80',{recursive:true});
 assert.deepEqual(fit(training.data),model);
 write('build/80/Data.mo','module {\npublic let tag="'+tag+'";\n public let rows:[[Nat]]='+JSON.stringify(training.data)+';\n public let annual:[Nat]='+JSON.stringify(flows.annual)+';\n}\n');
 write('build/80/expected.txt',state);
}
