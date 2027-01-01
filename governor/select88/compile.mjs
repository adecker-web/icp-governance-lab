import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {save,hash} from './io.mjs';
import {fit,forecast,serial} from './model.mjs';
import {probes} from './controls.mjs';
import panel from './panel.json' with {type:'json'};
import basis from './basis.json' with {type:'json'};
import decoder from './decoder.json' with {type:'json'};
const bytes=Buffer.from(basis.basis,'base64'),train=panel.train;
const p=decoder.probabilities;
assert.deepEqual(p.map(r=>r[0]),Object.values(panel).flat().map(r=>r.id));
assert.deepEqual(basis.residual,train.map((r,i)=>r.y*10000-p[i][1]));
const model=fit(train,bytes,basis.residual);
assert.deepEqual(model.delta,decoder.weights.map(r=>r.delta));
save('model',model);
const tag=hash(JSON.stringify([train,basis,decoder.weights,model]));
const wire=serial(tag,model);
if(process.argv[2]==='pin'){
 save('manifest',{tag,checkpoint:hash(wire),wasm:hash(readFileSync('deploy/select88/select88.wasm'))});
}else{
 const lines=['module {'];
 const add=(name,type,value)=>lines.push(' public let '+name+':'+type+'='+JSON.stringify(value)+';');
 lines.push(' public let basis:Blob="'+Array.from(bytes,x=>'\\'+x.toString(16).padStart(2,'0')).join('')+'";');
 add('err','[Int]',basis.residual);
 add('examples','[[Nat]]',train.map(r=>[r.kind,r.y,...r.day.flat()]));
 add('tag','Text',tag);
 add('probes','[[Nat]]',probes);
 add('answers','[[[Nat]]]',probes.map(x=>forecast(model,x)));
 writeFileSync('build/88/Data.mo',lines.join('\n')+'\n}\n');
 writeFileSync('build/88/expected.txt',wire);
}
