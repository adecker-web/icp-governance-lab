import {isDeepStrictEqual as same} from 'node:util';
import assert from 'node:assert/strict';
import {load,save} from './io.mjs';
import {history,span} from './history.mjs';
import {input} from './field.mjs';
import {fit} from './model.mjs';
export function derive(rows,prestate,direct,encoded){
 const before=new Map(prestate),proof=new Map(direct.records.map(p=>[p[0],p])),features=new Map(encoded.rows);
 assert.ok(direct.comparison.every(([,a,b])=>a===b),'Routing conflict');
 return rows.map(r=>input(r,before.get(r.id),proof.get(r.id),features));
}
if(import.meta.main){
 const rows=load('requests'),registry=history();
 const cutoff=Math.min(...rows.filter(r=>r.id>145000).map(r=>r.filed));
 const prestate=rows.filter(r=>r.kind!=='motion').map(r=>[r.id,registry.at(r)]);
 const cases=derive(rows,prestate,load('direct'),load('encoded'));
 const exclusions={},records=[],data=[];
 for(const [i,r] of rows.entries()){
  const q=cases[i],skip=k=>{const name=(r.id>145000?'test ':'train ')+k;exclusions[name]=(exclusions[name]??0)+1};
  if(q.exclude){skip(q.exclude);continue}
  if(r.kind==='motion'||r.id>145000)continue;
  if(r.filed+span>=cutoff){skip('notMature');continue}
  const after=registry.at(r,true);
  if(!after){skip('missingOutcome');continue}
  const y=Number(!same(after.value,q.target));
  records.push([r.id,after]);data.push([...q.x,y]);
 }
 console.log('Training cutoff',cutoff,'eligible',data.length,exclusions);
 console.log('Training counts by operation [n, discrepancies]',fit(data).slice(2,8));
 save('prestate',prestate);save('training',{cutoff,exclusions,records,data});save('model',fit(data));
}
