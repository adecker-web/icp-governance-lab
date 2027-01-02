import {inputs,pred,transfer} from './transfer.mjs';
import {evaluate} from './model.mjs';
import {budget,groups} from '../risk127/model.mjs';
import pay from './payments.json' with {type:'json'};
import sns from './sns.json' with {type:'json'};
import upstream from './upstream.json' with {type:'json'};
import releases from './releases.json' with {type:'json'};
import pins from './pins.json' with {type:'json'};
export const sources={inputs,pred,pay,sns,upstream,releases,pins};
export function run(){
 const {main,hard}=transfer();
 const boundaries=[main,hard].flatMap(rows=>[0,1].flatMap(k=>budget(rows,k).at(-1).slice(0,2)));
 const paths=sns.rows.map(r=>[r.id,r.at,r.status,r.position??-1,r.locations?.filter(v=>v[2]).length??0,
  r.seen??-1,sns.configured.length,sns.cutoff]);
 const totals=['days','mints','inside','outside','affected','overlap','masked','excluded','absent','sum']
  .map(k=>pay.months.reduce((s,m)=>s+m[k],0));
 const pass=k=>Object.values(upstream[k].tests).reduce((s,n)=>s+n,0);
 const context=[...boundaries,...groups(main,0,1),...groups(hard,0,1),...totals,pay.lead,pass('actual'),pass('control'),
  releases.filter(r=>r.direct).length];
 const grids={evidenceRows:main,tests:pay.tests,paths,extra:hard,context};
 return {grids,results:evaluate(grids)};
}
