// Offline benchmark. No SDK, network, credentials or remote binaries.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {run,sources} from '../../governor/rebuild124/run.mjs';
import {evidence,serial,branch,inputs} from '../../governor/rebuild124/model.mjs';
import {decide,inWindow,stayedOpen} from '../../governor/rebuild124/gate.mjs';
import {inspect,servicePath} from '../../governor/rebuild124/inspect.mjs';
import {train} from '../../governor/rebuild124/reader.mjs';
const home=new URL('../../governor/',import.meta.url);
const read=p=>readFileSync(new URL(p,home));
const hash=v=>createHash('sha256').update(v).digest('hex');
const json=k=>JSON.parse(read('rebuild124/'+k+'.json'));
const pins=json('manifest'),lock=json('lock');
assert.equal(hash(read('rebuild124/lock.json')),pins.seal);
for(const [p,h] of Object.entries(lock.files))assert.equal(hash(read(p)),h,p);
const {grids,results}=run();
for(const [k,v] of Object.entries({sources,grids,results}))assert.equal(hash(JSON.stringify(v)),lock.inputs[k]);
assert.deepEqual(results,json('results'));
assert.equal(hash(serial(pins.seal,results)),pins.checkpoint);
assert.deepEqual(results.summary[0],[73,50,49,49,49,1,23,2,1,1]);
assert.deepEqual(results.summary.slice(1,3),[[22,8,14,13,9,22,0,22,0,5,5],[28,27,145778,0,197]]);
assert.deepEqual(results.paths,[[137919,167,1,-1,0],[137920,167,0,167,29]]);
const {filings,observations,programs,releases,builds}=sources;
const wrong='f'.repeat(64);
let blocked=0;
function noConfirmation(values){
 assert.equal(decide(...values)[1],0);blocked++;
}
for(const [index,f] of filings.entries()){
 const n=observations.programs[index].nns,r=releases[index],p=programs.find(v=>v.id===f.id);
 const b=builds.find(v=>v.revision===r.revision&&v.target===r.file);
 const row=evidence(f,n,p,r,b);
 assert.deepEqual(results.files[index],[f.id,f.role,...row,...decide(...row)]);
 noConfirmation(evidence(f,n,p,r,null));
 if(!p)continue;
 for(const broken of [null,{...n,action:'Motion'},{...n,id:f.id+1},{...n,role:0},{...n,title:''},
  {...n,skip:!f.skip},{...n,source:0},{...n,digest:wrong},{...n,declared:wrong},{...n,bytes:n.bytes+1}]){
  const v=evidence(f,broken,p,r,b);assert.notEqual(v[0],1);noConfirmation(v);
 }
 for(const bad of [null,{...p,id:0},{...p,revision:'0'.repeat(40)},{...p,revision:null},{...p,source:null},
  {...p,source:wrong},{...p,service:null},{...p,service:wrong},{...p,module:''},{...p,digest:wrong},{...p,bytes:0}]){
  const v=evidence(f,n,bad,r,b);assert.notEqual(decide(...v)[0],1);noConfirmation(v);
 }
 for(const bad of [null,{...r,id:0},{...r,file:'wrong.gz'},{...r,revision:'0'.repeat(40)}]){
  const v=evidence(f,n,p,bad,b);assert.notEqual(decide(...v)[0],1);noConfirmation(v);
 }
 if(f.id===137919){
  // Even copied labels and an interface copied verbatim cannot rescue the wrong build.
  const copy={...p,revision:r.revision,service:p.source};
  noConfirmation(evidence(f,n,copy,r,b));
  if(b)assert.equal(evidence(f,n,copy,r,b)[3],-1);
 }
 if(f.id===137920&&b){
  assert.deepEqual(row,[1,1,1,1]);
  for(const bad of [{target:'governance.wasm.gz'},{revision:'0'.repeat(40)},{bytes:1},{sha256:wrong},{moduleSha256:wrong}]){
   const v=evidence(f,n,p,r,{...b,...bad});assert.equal(v[3],-1);noConfirmation(v);
  }
 }
}
const fork=structuredClone(sources);
fork.releases.forEach(r=>{r.expected=wrong;r.manifest=null});
fork.observations.programs.forEach(r=>r.library=null);
assert.deepEqual(inputs(fork),grids);
assert.throws(()=>branch(filings.find(f=>f.id===137920),[...observations.steps,observations.steps[0]],167));
const seen=new Set(programs.filter(p=>p.id<=139000).map(p=>JSON.stringify(p.exports)));
const later=programs.filter(p=>p.id>139000).map(p=>JSON.stringify(p.exports));
assert.deepEqual([seen.size,new Set(later).size,new Set(later.filter(x=>!seen.has(x))).size],[7,8,3]);
const readSet=train([{role:1,exports:['a']},{role:2,exports:['a']}]);
assert.deepEqual(readSet(['a']),[0,0,10000]);assert.deepEqual(readSet([]),[0,0,0]);
const state={status:1,opened:10,decided:0,deadline:20};
for(const [t,ok] of [[9,false],[10,true],[19,true],[20,false],[21,false]])assert.equal(inWindow(state,t),ok);
for(const bad of [{deadline:0},{decided:12},{status:2},{opened:NaN}])assert(!inWindow({...state,...bad},15));
for(const a of [-1,0,1])for(const b of [-1,0,1])for(const c of [-1,0,1])for(const d of [-1,0,1]){
 const fields=[a,b,c,d],gate=decide(...fields);
 assert.equal(gate[1],Number(fields.every(x=>x===1)));
 if(fields.includes(-1))assert.equal(gate[0],-1);
}
for(const x of [-2,2,null,NaN,'1',true])assert.deepEqual(decide(1,x,1,1),[]);
const header=Buffer.from('0061736d01000000','hex');
const label=(name,value)=>{const data=Buffer.concat([Buffer.from([name.length]),Buffer.from(name+value)]);
 return Buffer.concat([Buffer.from([0,data.length]),data])};
const meta=label('icp:public git_commit_id','a'.repeat(40)+'\n');
const pack=(...parts)=>gzipSync(Buffer.concat([header,...parts]));
assert.equal(inspect(pack(meta)).revision,'a'.repeat(40));
assert.equal(inspect(pack()).service,null);
for(const bad of [Buffer.of(0),gzipSync(header.subarray(0,7)),pack(meta,meta),pack(Buffer.of(7,2,0)),
 pack(Buffer.of(7,1,0,7,1,0)),pack(Buffer.of(0,255,255,255,255,127)),pack(Buffer.of(7,2,0,1))])
 assert.throws(()=>inspect(bad));
for(const role of [0,7,'1'])assert.throws(()=>servicePath(role));
console.log('v5',results.summary[0],blocked,'negative checks, 81 evidence combinations, 22 later cases');
const {distributions:d}=sources;
assert.deepEqual(results.summary[3],[36,36,18,18,30,6,36,0]);
assert.equal(new Set(d.map(v=>v.digest)).size,36);
assert.equal(d.filter(v=>programs.some(p=>p.digest===v.digest)).length,0);
assert.equal(new Set(d.map(v=>JSON.stringify(v.exports))).size,6);
assert.equal(d.filter(v=>seen.has(JSON.stringify(v.exports))).length,24);
assert.equal(d.filter(v=>later.includes(JSON.stringify(v.exports))||seen.has(JSON.stringify(v.exports))).length,30);
for(const mutate of [x=>x.distributions.pop(),x=>x.distributions.reverse(),
 x=>x.distributions[0].digest=wrong,x=>x.sample[0].revision=x.sample[1].revision]){
 const copy=structuredClone(sources);mutate(copy);assert.throws(()=>inputs(copy));
}
console.log('v5 transfer · 36 binaries across six revisions, 6 distinct method sets.',results.summary[3]);

assert.equal(builds.length,1);
assert.equal(builds[0].commit,lock.commits[1]);
assert.deepEqual(builds[0].matches,{'137919':false,'137920':true});
for(const row of results.files.filter(x=>x[5]!==0))assert.equal(builds[0].matches[row[0]],Boolean(row[7]));
const request={...state,id:2,title:'request',summary:'record'};
assert(stayedOpen(request,10,request,19));
for(const bad of [{status:3},{id:7},{decided:11},{title:'changed'},{opened:11},{summary:''},{deadline:18}])
 assert(!stayedOpen(request,10,{...request,...bad},19));
assert(!stayedOpen(request,10,null,15));
assert(!stayedOpen(request,10,{...request,deadline:30},20));
assert(!stayedOpen(request,16,request,15));
