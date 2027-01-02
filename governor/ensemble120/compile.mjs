import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {hash} from '../evidence115/plan.mjs';
import {verify} from '../adaptive119/api.mjs';
import proof from '../adaptive119/opening.json' with {type:'json'};
import parent from '../adaptive119/manifest.json' with {type:'json'};
import old from '../adaptive119/results.json' with {type:'json'};
import orig from '../prediction118/results.json' with {type:'json'};
import providers from '../prediction118/providers.json' with {type:'json'};
import history from '../behavior117/history.json' with {type:'json'};
import design from './design.json' with {type:'json'};
import {inputs,train,matrix,reportFor} from './model.mjs';
const root='build/120/',save=(name,v)=>write(root+name+'.json',JSON.stringify(v)+'\n');
await verify(proof);
const rows=inputs(history,providers),{results,matched}=train(rows);
for(const set of ['forecasts','tests']){
 for(const [i,r] of results[set].entries()){
  const v=old[set][i],o=orig[set][i];
  assert.deepEqual([...r.slice(0,5),r[11],r[12],r[15],r[16],r[5],r[6]],
    [...v.slice(0,5),v[13],v[6],v[9],v[10],v[14],v[15]]);
  assert.deepEqual([...r.slice(0,4),r[11]],[...o.slice(0,4),o[set==='tests'?4:5]]);
 }
}
assert.deepEqual(results.evidence,old.evidence);
const digest=x=>hash(JSON.stringify(x));
const lock={design,parent:parent.checkpoint,priorReceipt:digest(proof),history:digest(history),providers:digest(providers),matched:digest(matched),results:digest(results)};
const seal=hash(JSON.stringify(lock)+'\n');
save('lock',lock);save('results',results);
write(root+'Data.mo','module {\n public let seal:Text="'+seal+'";\n public let rows:[[Int]]='+JSON.stringify(rows)+';\n public let matched:[[Int]]='+JSON.stringify(matched)+';\n}\n');
const wire='SSGI120 '+seal+'\n'+matrix(results).map(r=>r.join(',')+'\n').join('');
write(root+'expected.txt',wire);
if(process.argv[2]==='pin'){
 const wasm=hash(read('deploy/ensemble120/ensemble120.wasm'));
 save('manifest',{seal,wasm,checkpoint:hash(wire)});
}
console.log(reportFor(results),matrix(results).length,'rows');
