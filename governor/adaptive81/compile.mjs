import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {hash,save} from './io.mjs';
import {fit,serialize} from './model.mjs';
import training from './training.json' with {type:'json'};
import model from './model.json' with {type:'json'};
import settings from '../forward79/model.json' with {type:'json'};
const tag=hash(JSON.stringify([training,model,settings.close]));
const state=serialize(tag,model);
if(process.argv[2]==='pin'){
 save('manifest',{tag,checkpoint:hash(state),wasm:hash(read('deploy/adaptive81/adaptive81.wasm'))});
}else{
 mkdirSync('build/81',{recursive:true});
 assert.deepEqual(fit(training.data),model);
 write('build/81/Data.mo','module {\n public let tag="'+tag+'";\n public let rows:[[Nat]]='+JSON.stringify(training.data)+';\n public let close='+settings.close+';\n}\n');
 write('build/81/expected.txt',state);
}
