import assert from 'node:assert/strict';
import {forecast,fit,why,scaled} from '../context94/model.mjs';
import {panel,at,staticFeatures} from '../context94/evidence.mjs';
import {paths,index} from '../context94/forward.mjs';
import {verifySource} from '../context94/settle.mjs';
import {grade,checks} from '../context94/grade.mjs';
import {DAY,ns} from '../stall89/data.mjs';
import keys from '../stall89/keys.json' with {type:'json'};
import input from '../context94/input.json' with {type:'json'};
import samples from '../context94/source.json' with {type:'json'};
import fixed from '../context94/lock.json' with {type:'json'};
import report from '../context94/report.json' with {type:'json'};
import independent from '../context94/independent.json' with {type:'json'};
import model from '../context94/model.json' with {type:'json'};
import meta from '../context94/validation.json' with {type:'json'};
assert.deepEqual(grade(),report);assert.equal(meta.digest,fixed.raw);
assert.equal(report.lock,independent.lock);assert.ok(!report.promote&&!report.voting);
assert.deepEqual(fit(input.train),model);
assert.throws(()=>fit([...input.train,input.train[0]]));
assert.equal(paths.length,432);assert.equal(new Set(paths.map(index)).size,432);
assert.equal(input.train.length,52);
const train=new Set(input.train.map(r=>r[0]));
assert.ok(fixed.rows.every(r=>!train.has(r.id)));
for(const [k,g] of Object.entries(report.groups)){
 assert.deepEqual(checks(g,g.releases),report.failures[k]);
 for(const task of ['delay','daily','active','inactive'])
  assert.deepEqual(Object.values(g[task].results).map(x=>x.loss),independent.errors[k][task]);
 assert.deepEqual(checks({...g,delay:null},g.releases),['coverage']);
 const good=structuredClone(g);good.over[4]=0;
 for(const task of ['delay','daily','active','inactive'])good[task].results.guarded.loss=0;
 assert.deepEqual(checks(good,g.releases),[]);
}
for(const path of paths){
 const x=[0,6,1,1,...path,7906],[[ok,p,lo,hi,q,flags]]=forecast(model,x);
 assert.ok(ok&&lo<=p&&p<=hi&&hi<=10000);
 assert.equal(q,flags?7906:p);
 assert.equal(!!flags,!!why(flags).length);
 if(path[3]===3||[1,3].includes(path[4]))assert.ok(flags);
 for(const t of [0,1,7848,10000])assert.ok(scaled(q,t)<=Math.min(q,t));
}
for(const bad of [null,{},[],Array(10),[0,0,0,1,1,0,0,1,1,10001]])assert.deepEqual(forecast(model,bad),[[0]]);
const missing=[1,16,3,0,0,0,0,3,0,5300];
assert.equal(forecast(model,missing)[0][4],5300);
const sample=samples[0],changed=structuredClone(sample);changed.files[2][1]='1'.repeat(64);
assert.throws(()=>verifySource(sample,changed));
assert.throws(()=>staticFeatures({id:1,base:'',version:''},sample));
const cutoff=1799200000,version='a'.repeat(40),base='b'.repeat(40);
const elect=(i,t,v)=>[i,t,'elect','','','',{replica_version_to_elect:v}];
const subnet=keys[0].slice(14);
const deploy=(i,t,key)=>[i,t,'deploy','','','',{replica_version_id:version,subnet_id:key}];
const seeds=keys.map(key=>({key,ns:'1',state:{revision:base,members:['node']}}));
const first=elect(1,cutoff-3*DAY,version);
const write=t=>({key:keys[0],ns:String(ns(t)),state:{revision:'d'.repeat(40),members:['node']}});
function inspect(rows=[],writes=[]){
 const history=panel([first,...rows],seeds,writes);
 return at({...history.docs[0],base},cutoff,history);
}
assert.deepEqual(inspect([elect(2,cutoff,'c'.repeat(40)),deploy(3,cutoff,subnet)],[write(cutoff)]),inspect());
assert.equal(inspect([deploy(2,cutoff-1,subnet)]).flags[4],2);
assert.equal(inspect([deploy(2,cutoff-1,subnet)],[write(cutoff-2)]).flags[4],3);
assert.equal(inspect([deploy(2,cutoff-1,'outside')]).flags[4],1);
assert.equal(inspect([elect(2,cutoff-1,base)]).flags[1],1);
assert.equal(inspect([],[write(cutoff-1)]).before,46);
console.log('Verified context timing, subnet evidence, source mismatch, fallback arithmetic, all paths and scores.');
