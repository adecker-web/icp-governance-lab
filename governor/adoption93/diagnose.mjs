// Post-scoring analysis of coarse input groups. Never used for prediction or model selection.
import assert from 'node:assert/strict';
import {save} from './io.mjs';
import inputs from './input.json' with {type:'json'};
import labels from './independent.json' with {type:'json'};
import locked from './lock.json' with {type:'json'};
import report from './report.json' with {type:'json'};

function collisions(rows){
 const map=new Map();
 for(const {id,active,key,p} of rows){
  const code=key.join('/');
  if(!map.has(code))map.set(code,{key,p,starts:[],inactive:[]});
  const cell=map.get(code);
  assert.equal(p,cell.p);
  cell[active?'starts':'inactive'].push(id);
 }
 const cells=[...map.values()];
 const mixed=cells.filter(c=>c.starts.length&&c.inactive.length);
 return {cells,n:rows.length,mixed:mixed.reduce((s,c)=>s+c.starts.length+c.inactive.length,0),
  leastErrors:mixed.reduce((s,c)=>s+Math.min(c.starts.length,c.inactive.length),0)};
}
const output={};
for(const k of ['fresh','replay']){
 const issue=[],delay=[],byRelease=[],g=report.groups[k];
 for(const r of inputs[k]){
  const {id,family}=r;
  const {active,delay:d,y}=labels.labels.find(x=>x.id===id);
  const row=locked.rows.find(x=>x.id===id);
  issue.push({id,active,key:[family],p:row.issue[2]});
  if(d!==null)delay.push({id,active,key:[family,r.days[d][1]],p:row.days[d][4][3]});
  let net=0;
  for(const [i,[[,old,,now]]] of row.days.entries()){
   net+=(old-y[i]*10000)**2-(now-y[i]*10000)**2;
  }
  byRelease.push({id,active,net});
 }
 const net=byRelease.reduce((a,r)=>a+r.net,0);
 assert.equal(net,g.daily.results.intent92.loss-g.daily.results.recent.loss);
 const reversals=byRelease.filter(r=>net*(net-r.net)<0).map(r=>r.id);
 const a=collisions(issue),b=collisions(delay);
 output[k]={issue:a,delay:b,byRelease,reversals};
 console.log(k,'delayed releases sharing conflicting groups',b.mixed,'of',b.n,'minimum errors',b.leastErrors,'reversals',reversals);
}
save('diagnostics',output);
