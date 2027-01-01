import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {save,hash} from './io.mjs';
import {forecast,serial} from './model.mjs';
import model from './model.json' with {type:'json'};
import data from './training.json' with {type:'json'};
import titles from './titles.json' with {type:'json'};
import inputs from './inputs.json' with {type:'json'};
import {controls} from './controls.mjs';
import {fit} from './train.mjs';

assert.deepEqual(fit(),model);
const tag=hash(JSON.stringify([data,titles,inputs,model]));
const wire=serial(tag,model,inputs.forward);
if(process.argv[2]==='pin'){
 save('manifest',{tag,checkpoint:hash(wire),wasm:hash(readFileSync('deploy/predictive86/predictive86.wasm'))});
}else{
 const lines=['module {'];
 const add=(name,type,value)=>lines.push(' public let '+name+':'+type+'='+JSON.stringify(value)+';');
 const blob=(name,rows)=>{
  const bytes=rows.flat();assert.ok(bytes.every(v=>Number.isInteger(v)&&v>=0&&v<256));
  lines.push(' public let '+name+':Blob="'+bytes.map(x=>'\\'+x.toString(16).padStart(2,'0')).join('')+'";');
 };
 blob('fit',data.fit);blob('cal',data.calibrate);
 blob('bits',titles.features.map(s=>Array.from(s,Number)));
 add('tag','Text',tag);add('weights','[[[Nat]]]',model.weights);
 add('forward','[[Nat]]',inputs.forward.map(v=>[0,0,...v[5]]));
 add('probes','[[Nat]]',controls);
 add('answers','[[[Nat]]]',controls.map(x=>forecast(model,x)));
 writeFileSync('build/86/Data.mo',lines.join('\n')+'\n}\n');
 writeFileSync('build/86/expected.txt',wire);
}
