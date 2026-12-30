import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
import {audit,unpack,closes} from '../veto/archive.mjs';
import {history} from '../veto/history.mjs';
import {history as stages} from '../simulation/history.mjs';
import {decide,compare,ballots,inputFor} from '../veto/model.mjs';
import {summarize,csv} from '../veto/metrics.mjs';
import {verify,digest} from '../veto/api.mjs';
import {match} from '../veto/score.mjs';
const s=JSON.parse(read('veto/reports/opening.json','utf8'));
const open=await audit(s);
assert.equal(open.journal.length,1);
assert.equal(open.rows.length,0);
const {h,items:[start]}=unpack(s).obs;
for(const change of [{at:34},{sourceAt:10},{instructions:2},{input:{...start.input,guard:true}},
  {plan:{...start.plan,reject:'Proceed'}},{parent:[255]},{opened:1},{old:'a'}])
 await assert.rejects(verify({...start,...change}));
const m=summarize(history);
assert.deepEqual([m.scored,m.releases,m.incidents,m.events,m.vetoes,m.changes,m.wait,m.instructions],[58,13,1,2,0,0,null,null]);
assert.deepEqual(m.results.map(x=>[x.proceed,x.misses,x.holds,x.disagreements]),[[58,2,0,0],...[1,2,3].map(()=>[56,0,0,2])]);
assert.equal(csv(history).trim().split('\n').length,59);
for(const [k,x] of history.entries()){
 const old=stages[k];
 assert.deepEqual(x.input,inputFor({...old,decision:null,y:1-old.y,incident:'changed',executed:false}));
 assert.equal(x.id,old.id);
 assert.deepEqual(x.calls,compare(x.input,'Adopted'));
 for(const ballot of ballots){
   const [,b,c,d]=compare(x.input,ballot);
   if(b==='Hold')assert.equal(c,'Hold');
   assert.equal(d,c==='Hold'?c:ballot==='Pending'?'Waiting':ballot==='Rejected'?'Veto':c);
 }
}
const ok={control:399,chance:399,guard:false,choice:0,votes:[0,0,2]};
assert.equal(decide(ok).reject,'Veto');
for(const patch of [{control:400},{chance:400},{guard:true},{votes:[0,1,2]},{choice:1},{choice:2}]){
 const p=decide({...ok,...patch});
 assert.deepEqual([p.ai,p.pending,p.adopt,p.reject],Array(4).fill('Hold'));
}
for(const patch of [{votes:[0,0]},{votes:[0,0,3]},{control:0},{guard:1},{choice:3},{chance:10000}])
 assert.throws(()=>decide({...ok,...patch}));
assert.throws(()=>compare(ok,'Unknown'));
const x=stages[0],input=inputFor(x),plan=decide(input),t=Number(h.opened)+300;
const pair={old:x.old,next:x.version,bp:x.bp};
const p={...start,id:501,election:500,seq:1,at:t+30,linked:Number(start.at)+10,parent:await digest(start),
 filed:t,deadline:t+70,old:x.old,next:x.version,sourceIndex:1,sourceAt:t+20,start:x.input.start,target:x.bp,instructions:500,input,plan};
const record={id:p.id,election:p.election,requested:pair,filed:t,deadline:p.deadline,issued:t+10,example:false,receipt:[1],reason:''};
const source={...record,seq:1,at:t+20,old:p.old,next:p.next,input:x.input,plan:x.simulation};
const base={...record,engine:true,early:[1],decided:t+75,observedDecision:t+78,executed:t+80,resolvedAt:t+85,failed:0,status:4};
const row={...x,id:'501',filed:t,election:500,times:Array(12).fill(t+23),ready:true,
 decision:t+75,until:0,simulatedAt:t+23,incident:'505',y:1,status:'Scored'};
const run=({list=[start,p],stage=source,control={},r={},change={},a={},b={},cut=t+800000}={})=>match(
 {h:{...h,count:list.length,clock:cut,lastScan:cut},items:list},
 {rows:[{...row,...r}],issues:[],journal:[{},{cert:t+23}]},
 {sim:{items:[{},stage]},check:{items:[{...record,rules:x.rules,...control}]},
  ev:{items:[{...base,...change,...a}]},p9:{items:[{...base,...change,...b}]}},cut,z=>Number(z.at)+3);
const m1=(await run()).summary;
assert.deepEqual([m1.scored,m1.wait,m1.instructions,m1.vetoes],[1,42,500,0]);
assert.ok(m1.results.every(x=>x.misses===1));
const rejected={status:2,executed:0,resolvedAt:0};
const veto=await run({change:rejected});
assert.deepEqual(veto.rows[0].calls,['Rejected','Proceed','Proceed','Veto']);
assert.deepEqual([veto.summary.vetoes,veto.summary.scored,veto.summary.wait,veto.rows[0].y],[1,0,42,null]);
assert.equal(veto.summary.results[3].misses,0);
const failed=await run({change:{status:5,executed:0,failed:t+82}});
assert.deepEqual([failed.summary.failed,failed.summary.scored,failed.rows[0].calls[3]],[1,0,'Proceed']);
for(const params of [{b:rejected},{cut:t+76},{cut:t+70},{a:{decided:t+74}},{b:{observedDecision:0}}]){
 const r=await run(params);
 assert.deepEqual([r.summary.waiting,r.summary.scored,r.summary.vetoes,r.rows[0].wait],[1,0,0,null]);
}
for(const params of [{list:[start]},{r:{times:[]}},{r:{until:t+33}},{r:{decision:t+33}},
 {cut:t+33},{list:[start,{...p,deadline:t+33}],stage:{...source,deadline:t+33},control:{deadline:t+33}}]){
 const r=await run(params);
 assert.deepEqual([r.summary.missing,r.summary.scored,r.rows[0].calls[3]],[1,0,'Insufficient']);
}
for(const patch of [{sourceIndex:0},{target:5},{instructions:-1},{linked:t+32},{parent:[1]},{at:t+72},
 {input:{...input,guard:true}},{plan:{...plan,reject:'Proceed'}}])await assert.rejects(run({list:[start,{...p,...patch}]}));
for(const control of [{example:true},{rules:401},{filed:t-1},{reason:'Missing'}])await assert.rejects(run({control}));
await assert.rejects(run({change:{status:2}}));
await assert.rejects(run({list:[start,p,{...p,seq:2,linked:t+34,at:t+40,parent:await digest(p)}]}));
assert.equal((await run({cut:t+80+604800})).summary.scored,0);
assert.equal(closes.length,14);
for(const cut of closes)assert.equal((await run({cut})).summary.scored,Number(cut>t+80+604800));
console.log('Verified all four policies, pending and rejected votes, seven-day outcomes, exclusions, receipts and cutoffs.');
