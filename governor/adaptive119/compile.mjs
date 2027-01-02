import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {hash} from '../evidence115/plan.mjs';
import {verify} from '../prediction118/api.mjs';
import proof from '../prediction118/opening.json' with {type:'json'};
import parent from '../prediction118/manifest.json' with {type:'json'};
import old from '../prediction118/results.json' with {type:'json'};
import providers from '../prediction118/providers.json' with {type:'json'};
import history from '../behavior117/history.json' with {type:'json'};
import design from './design.json' with {type:'json'};
import {inputs,train,matrix,reportFor} from './model.mjs';
const root='build/119/',save=(name,v)=>write(root+name+'.json',JSON.stringify(v)+'\n');
await verify(proof);
const rows=inputs(history,providers),{results,matched}=train(rows);
for(const [i,r] of results.forecasts.entries()){
 const v=old.forecasts[i];
 assert.deepEqual([...r.slice(0,4),r[9],r[13],r[10]],[...v.slice(0,6),v[7]]);
}
for(const [i,r] of results.tests.entries()){
 const v=old.tests[i];
 assert.deepEqual([...r.slice(0,4),r[13],r[9],r[10]],v.slice(0,7));
}
const digest=x=>hash(JSON.stringify(x));
const lock={design,parent:parent.checkpoint,priorReceipt:digest(proof),history:digest(history),providers:digest(providers),matched:digest(matched),results:digest(results)};
const seal=hash(JSON.stringify(lock)+'\n');
save('lock',lock);save('results',results);
write(root+'Data.mo','module {\n public let seal:Text="'+seal+'";\n public let rows:[[Int]]='+JSON.stringify(rows)+';\n public let matched:[[Int]]='+JSON.stringify(matched)+';\n}\n');
const wire='SSGI119 '+seal+'\n'+matrix(results).map(r=>r.join(',')+'\n').join('');
write(root+'expected.txt',wire);
if(process.argv[2]==='pin'){
 const wasm=hash(read('deploy/adaptive119/adaptive119.wasm'));
 save('manifest',{seal,wasm,checkpoint:hash(wire)});
}
console.log(reportFor(results),matrix(results).length,'rows');
