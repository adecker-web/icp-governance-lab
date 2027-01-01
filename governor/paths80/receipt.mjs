import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {live,verify} from './api.mjs';
import {save} from './io.mjs';
import {demo,invalid,flags,budgets,budgetCases} from './fixtures.mjs';
import predictions from './predictions.json' with {type:'json'};
const mode=process.argv[2]||'saved';
const saved=mode==='collect'?null:JSON.parse(readFileSync('paths80/opening.json'));
if(saved){
 console.log('Saved Lab module and checkpoint',await verify(saved));
 await assert.rejects(verify({...saved,proof:saved.code}));
}
if(mode!=='saved'){
 const lab=await live(saved?.id??process.argv[3]);
 const cases=demo.flatMap(c=>[1,24,48,72,168].flatMap(h=>[0,1].map(v=>[[h,v],...c.packet.slice(1)])));
 const grid=budgets();
 async function query(name,rows,n){
  const acc=[];
  for(let i=0;i<rows.length;i+=n)acc.push(...await lab[name](rows.slice(i,i+n)));
  return acc;
 }
 const valid=predictions.filter(q=>q.p);
 const [out,sims,bad,guards,policies]=await Promise.all([
  query('forecast',valid.map(q=>q.x),128),query('compare',cases,24),
  query('compare',invalid,12),lab.guard(flags),query('supply',[...grid,...budgetCases],128)
 ]);
 assert.deepEqual(out,valid.map(q=>q.p));
 assert.ok(sims.every(b=>b.length===4)&&bad.every(b=>b.length===0));
 assert.ok(guards.every(v=>v===1||v===2));
 assert.ok(policies.slice(0,grid.length).every(v=>v.length===7)&&policies.slice(grid.length).every(v=>!v.length));
 assert.ok((await lab.forecast([[],[4,0,0],[1,2,1],[1,0,16]])).every(v=>v.length===0));
 console.log('Live comparisons',lab.receipt.id,lab.seen,valid.length,'predictions',sims.length,'scenarios',invalid.length,'invalid',guards.length,'guard tests',grid.length,'budgets');
 if(mode==='collect')save('opening',lab.receipt);
}
