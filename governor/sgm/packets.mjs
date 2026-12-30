// Emit only the pre-outcome facts. Neither the earlier votes nor the seven-day label enter the model.
import {history} from '../simulation/history.mjs';
import limits from '../rollback/limits.json' with {type:'json'};
import {packet} from './model.mjs';
const rows=history.map(r=>{
 const tests=[Number(r.tests.some(v=>v.before===0&&v.after!==0)),...[r.lab,r.adaptive,r.stateful,r.council].map(v=>v?Number(!!(v.flags||v.control)):2)];
 const facts={start:r.input.start,target:r.bp,line:r.line,passed:r.passed,failed:r.failed,before:limits[r.old].caps,after:limits[r.version].caps,tests};
 return {id:r.id,...packet(facts)};
});
console.log(JSON.stringify(rows));
