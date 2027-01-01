import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {startWorld85} from '../ui/world85.mjs';
import {verify} from '../world85/api.mjs';
import {replay} from '../world85/replay.mjs';
import {advise,resume} from '../world85/plan.mjs';
import {digest} from '../world85/bench.mjs';
import opening from '../world85/opening.json' with {type:'json'};
import lock from '../world85/lock.json' with {type:'json'};
import report from '../world85/report.json' with {type:'json'};
import validation from '../world85/validation.json' with {type:'json'};

assert.equal(digest(lock),report.commitment);
assert.equal(validation.decisions,lock.plans);assert.equal(validation.responses,lock.responses);
const sums=lock.policies.map(()=>[0,0,0,0,0,0,0,0,0,0]),plans=[],tails=[];
let swap=0,without=0;
for(const k of lock.cases.keys()){
 for(const method of lock.policies.keys()){
  const a=replay(k,method),q=replay(k,method,0),s=replay(k,method,1);
  plans.push(a.plan);
  assert.deepEqual(q.plan,s.plan);
  assert.deepEqual(q.continuation[1],q.plan[1].slice(1));
  assert.deepEqual(s.continuation[1],s.plan[2].slice(1));
  const [x,m,b]=a.alternatives;
  if(!method){
   tails.push(q.continuation,s.continuation);
   swap+=m.loss-x.loss;without+=b.loss-x.loss;
  }
  assert.equal(a.losses[method],x.loss);
  const penalty=x.missed*a.settings[11];
  const v=[x.loss,x.missed,x.served,x.out,x.spend,x.burn,x.net,q.alternatives[0].loss,x.loss-penalty/2,x.loss+penalty];
  v.forEach((n,j)=>sums[method][j]+=n);
 }
}
const n=lock.cases.length;
assert.equal(swap/n,report.overall.swapped.change);assert.equal(without/n,report.overall.omitted.change);
assert.equal(digest(plans),lock.plans);assert.equal(digest(tails),lock.responses);
const keys=['loss','missed','served','offline','spend','burn','net','quiet','half','double'];
sums.forEach((v,i)=>v.forEach((s,j)=>assert.equal(s/n,report.overall.metrics[i][keys[j]])));

const w=new JSDOM(readFileSync('ui/index.html','utf8'),{url:'https://example.org/?world85'}).window;
const d=w.document,$=id=>d.getElementById(id),text=id=>$(id).textContent;
const change=(id,v)=>{$(id).value=String(v);$(id).onchange()};
const meta=await verify(opening);
const lab={meta,advise:async a=>a.map(advise),resume:async a=>a.map(([x,p])=>resume(x,p))};
const services={live:async()=>lab,verify};
assert.equal(d.querySelectorAll('a[href="/?world85"]').length,1);
await startWorld85(d,w,null,null,services);
assert.equal($('pair85').options.length,156);
assert.equal(text('health'),'Lab checkpoint verified');
assert.match(text('impact85'),/Loss 288 .*306/);
assert.match(text('source85'),/59781 and 59935/);
assert.equal($('shock85').getAttribute('aria-pressed'),'true');
assert.match(text('balance85'),/180 − burn 132 = net issuance 48/);
assert.equal($('weeks85').querySelectorAll('.offline85').length,1);
const buttons=d.querySelectorAll('.switch85 button');
buttons[1].click();assert.match(text('impact85'),/Loss 306 .*\+18/);
buttons[2].click();assert.match(text('impact85'),/Loss 336 .*\+48/);
$('quiet85').click();assert.match(text('impact85'),/Loss 210/);
buttons[2].click();assert.match(text('impact85'),/no backup/);
for(const [i,s] of ['Draft only','Hold · Earlier hold','Earlier deferral','Expired observation','Competing work','Incomplete checks','Unexpected state'].entries()){
 change('check85',i);assert.ok(text('guard85').includes(s));
 assert.equal(text('guard85').includes('No continuation'),i!==0);
 await $('verify85').onclick();assert.match(text('reply85'),/Lab agrees/);
}
d.querySelector('[data-example="69"]').click();assert.match(text('impact85'),/Loss 544 .*435/);
d.querySelector('[data-example="383"]').click();buttons[2].click();assert.match(text('impact85'),/−27/);
for(let i=0;i<5;i++)for(let j=0;j<9;j++){
 change('group85',i);change('metric85',j);
 assert.equal($('scores85').children.length,5);
 assert.doesNotMatch(text('scores85')+text('changes85'),/NaN|undefined/);
}
for(let i=0;i<156;i++){
 change('pair85',i);change('profile85',i%4);change('policy85',i%5);
 const pair=lock.cases[i*4+i%4];
 assert.equal(pair[0],i);
 assert.equal($('weeks85').children.length,4);
 assert.doesNotMatch(text('weeks85')+text('impact85')+text('story85'),/undefined|NaN|null/);
}
const pending=$('verify85').onclick();$('quiet85').click();await pending;
assert.equal(text('reply85'),'');assert.equal($('verify85').disabled,false);
const genuine=lab.resume;
lab.resume=async()=>[[[1,2],[]]];
await $('verify85').onclick();assert.match(text('reply85'),/No matching/);
lab.resume=genuine;lab.advise=async()=>[[]];
await $('verify85').onclick();assert.match(text('reply85'),/No matching/);
services.live=async()=>{throw Error('offline')};
await $('refresh85').onclick();assert.equal($('verify85').disabled,true);assert.match(text('receipt85'),/Saved checkpoint verified/);
services.verify=async()=>{throw Error('invalid')};
await $('refresh85').onclick();assert.match(text('receipt85'),/Checkpoint unavailable/);
assert.equal($('verify85').disabled,true);
console.log('Phase 85 UI passed. All 3,120 plans, 1,248 continuations, score comparisons, guards, stale and invalid responses, local fallback.');
