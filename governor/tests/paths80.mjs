import assert from 'node:assert/strict';
import {run,describe,step,defaults,day,week,forecast,fit,supply} from '../paths80/model.mjs';
import {demo,invalid,flags,budgetCases} from '../paths80/fixtures.mjs';
import {economics,compare} from '../paths80/grade.mjs';
import {route} from '../retrieval75/rank.mjs';
import training from '../paths80/training.json' with {type:'json'};
import model from '../paths80/model.json' with {type:'json'};
assert.deepEqual(fit(training.data),model);
for(let k=0;k<4;k++)for(let i=0;i<2;i++)for(let g=0;g<16;g++){
 const p=forecast(model,[k,i,g]);assert.ok(p.every(x=>Number.isInteger(x)&&x>=0&&x<=10000)&&p.length===10);
}
for(const x of invalid)assert.deepEqual(run(x),[]);
for(const x of budgetCases)assert.deepEqual(supply(x),[]);
for(const s of flags)assert.equal(route(s,true),s.includes(1)?1:2);
const paths=demo.map(({packet})=>({out:[0,1].map(m=>describe(run([[24,m],...packet.slice(1)])))}));
assert.equal(paths[1].out[0][0].contrast,day/4);assert.equal(paths[1].out[1][0].contrast,week);
assert.equal(paths[2].out[0][1].blocked,1);assert.equal(paths[3].out[0][1].blocked,0);
assert.equal(paths[1].out[0][2].stale,1);assert.equal(paths[1].out[0][2].applied,1);
assert.deepEqual(paths[5].out[0][2].two,[2]);assert.equal(paths[6].out[0][3],null);
assert.equal(paths[4].out[0][0].duration,week);assert.deepEqual(paths[4].out[0][0].seven,[1]);
assert.equal(compare(paths)[3].n,5);
let checks=0;
for(const h of [1,12,24,48,72,168])for(const mode of [0,1])for(const {packet} of demo){
 const raw=run([[h,mode],...packet.slice(1)]);
 assert.equal(raw.length,4);
 const z=describe(raw);
 assert.equal(z[0].blocked,0);assert.equal(z[1].contrast,0);
 let fact=step(packet[1],packet[2]);
 for(const event of packet.slice(4))fact=step(fact,event.slice(1));
 assert.deepEqual(fact,z[0].seven);
 for(const r of z.filter(Boolean))assert.ok(r.contrast<=week&&r.duration<=week);
 checks++;
}
for(let at=0;at<=168;at++){
 const b=describe(run([[24,0],[1],[1,2],[],[at*day/24,1,3]]));
 assert.equal(b[0].contrast,at*day/24);
 assert.deepEqual(b[0].seven,b[1].seven);
 assert.equal(b[2].stale,Number(at<=24));
}
assert.equal(economics().total,1296);
assert.deepEqual(supply(defaults),[91147442,122799060,94398942,90647442,34151618,30650118,69564720]);
console.log('Controlled cases only',checks,'paths, 169 overwrite times,',invalid.length,'malformed packets, 128 model cells,',flags.length,'guards, 1296 budgets');
