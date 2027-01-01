import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {hash,save} from './io.mjs';
import {counts,serialize,limits,penalties,propose} from './model.mjs';
import {probes} from './fixtures.mjs';
import training from '../adaptive81/training.json' with {type:'json'};
import frozen from '../adaptive81/model.json' with {type:'json'};
assert.deepEqual(counts,frozen);assert.equal(training.data.length,1507);
const tag=hash(JSON.stringify([training,counts,limits,penalties]));
const state=serialize(tag,counts);
if(process.argv[2]==='pin'){
 save('manifest',{tag,checkpoint:hash(state),wasm:hash(read('deploy/drafts82/drafts82.wasm'))});
}else{
 mkdirSync('build/82',{recursive:true});
 const lines=['module {',' public let tag="'+tag+'";',' public let rows:[[Nat]]='+JSON.stringify(training.data)+';',
  ' public let inputs:[[[Nat]]]='+JSON.stringify(probes)+';',' public let expected:[[[Nat]]]='+JSON.stringify(probes.map(propose))+';','}'];
 write('build/82/Data.mo',lines.join('\n')+'\n');
 write('build/82/expected.txt',state);
}
