import {measure,fixture} from './execute.mjs';
import {binary} from './runtime.mjs';
import pins from './digests.json' with {type:'json'};
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const file='differential/observations.json',results={fixture,versions:{}};
for(const v of Object.keys(pins)){
 const sha256=binary(v);console.log('Testing',v,sha256);
 const runs=await measure(v);
 results.versions[v]={sha256,runs};
 console.log('Measured',v,JSON.stringify(runs[1][0]));
}
const body=JSON.stringify(results,null,0)+'\n';
if(existsSync(file))assert.equal(body,readFileSync(file,'utf8'));
else writeFileSync(file,body);
console.log(Object.keys(results.versions).length,'version-specific PocketIC servers');
