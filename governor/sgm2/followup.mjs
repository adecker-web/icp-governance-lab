// Outcomes are joined only after both models have produced an action.
import {collect,evaluate} from './score.mjs';
import {collect as source,evaluate as score} from '../sgm/score.mjs';
import {metrics} from './benchmark.mjs';
import {strict as assert} from 'node:assert';
const [d,original]=await Promise.all([collect(),source()]);
const [lab,trial]=await Promise.all([evaluate(d),score(original)]);
const rows=[];
for(const row of lab.rows){
 const x=trial.rows.find(v=>String(v.id)===row.id);
 if(!x?.ready||!x.eligible)continue;
 assert.equal(x.cert,row.baseCert);
 assert.deepEqual(x.input,row.input);
 assert.deepEqual(x.output,row.a.output);
 rows.push({...row,reversed:x.y,incident:x.incident});
}
const summary=key=>{
 const {n,proceed,held,deferred,extra,caught,missed}=metrics(rows,key);
 return {n,proceed,held,deferred,extra,caught,missed};
};
console.log(JSON.stringify({kind:'Retrospective replay',cut:trial.cut,labPairs:lab.rows.length,unpaired:lab.waiting,
 matched:rows.length,incidents:new Set(rows.filter(r=>r.reversed).map(r=>r.incident)).size,v1:summary('a'),v2:summary('b')},null,2));
