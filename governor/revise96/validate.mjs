import assert from 'node:assert/strict';
import {live,verify} from './api.mjs';
import {save} from './io.mjs';
import {forecast} from './model.mjs';
import {lock,digest} from './lock.mjs';
import m from './model.json' with {type:'json'};
import input from './input.json' with {type:'json'};
import prior from '../calibrate95/lock.json' with {type:'json'};
import fixed from './lock.json' with {type:'json'};
import opening from './opening.json' with {type:'json'};
assert.deepEqual(lock(),fixed);
const offline=process.argv[2]==='--offline';
const lab=offline?null:await live(opening.id);
await verify(opening);
const rows=[...input.fresh,...input.replay].filter(r=>r.x).map(r=>r.x);
const results=lab?await lab.predict(rows):rows.map(x=>forecast(m,x));
assert.equal(results.length,23);assert.equal(digest(results),fixed.raw);
let kept=0;
for(const [i,r] of fixed.rows.entries())for(const [d,p] of r.days.entries()){
 const old=prior.rows[i].days[d];
 assert.deepEqual(p.slice(0,5),old);
 if(d!==r.d){assert.equal(p[6],old[2]);assert.equal(p[5],old[2]);kept++}
}
assert.equal(kept,502);
console.log(offline?'Offline':'Live Lab',results.length,'checks,',kept,'untouched daily windows');
save('validation',{forecasts:525,checks:23,kept,digest:fixed.raw,checkpoint:fixed.pins.checkpoint});
