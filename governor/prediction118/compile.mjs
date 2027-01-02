import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {hash} from '../evidence115/plan.mjs';
import {verify} from '../behavior117/api.mjs';
import proof from '../behavior117/opening.json' with {type:'json'};
import old from '../behavior117/lock.json' with {type:'json'};
import periods from '../effects116/records.json' with {type:'json'};
import data from '../behavior117/history.json' with {type:'json'};
import p from './providers.json' with {type:'json'};
import {inputs,plan,analyze,matrix,compareSummary} from './model.mjs';
const root='build/118/',save=(name,v)=>write(root+name+'.json',JSON.stringify(v)+'\n');
await verify(proof);
assert.equal(hash(JSON.stringify(data)),old.history);
assert.deepEqual(p.digests.slice(0,11),periods.months.slice(1).map(m=>[m.first,m.last,m.digest]));
const rows=inputs(data,p),result=analyze(rows);
const binding={plan,history:old.history,providers:hash(JSON.stringify(p)),results:hash(JSON.stringify(result))};
const seal=hash(JSON.stringify(binding)+'\n');
save('lock',binding);save('results',result);
write(root+'Data.mo','module {\n public let seal:Text="'+seal+'";\n public let rows:[[Int]]='+JSON.stringify(rows)+';\n}\n');
const wire='SSGI118 '+seal+'\n'+matrix(result).map(r=>r.join(',')+'\n').join('');
write(root+'expected.txt',wire);
if(process.argv[2]==='pin'){
 const wasm=hash(read('deploy/prediction118/prediction118.wasm'));
 save('manifest',{seal,wasm,checkpoint:hash(wire)});
}
console.log(compareSummary(result.summary),matrix(result).length,'committed rows');
