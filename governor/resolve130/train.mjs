import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fit} from '../reader129/match.mjs';
import prior from '../reader129/models.json' with {type:'json'};
import {engine,sparse,width} from './engine.mjs';
import {partition,comparison,examples,dimension} from './features.mjs';
import {sets} from './inputs.mjs';
import {vectors} from './states.mjs';
import assert from 'node:assert/strict';
const hash=x=>createHash('sha256').update(x).digest('hex');
export function trainer(check=false){
 const z=check?new WebAssembly.Module(read('build/130/kernel.wasm')):null;
 if(check)assert.deepEqual(WebAssembly.Module.imports(z),[]);
 const m=check?new WebAssembly.Instance(z).exports:null;
 if(check){assert.equal(m.learn(1,width),-1);assert.equal(m.learn(4,width+1),-1)}
 let jobs=0;
 function job(rows,dims){
  assert(rows.length&&rows.length%2===0&&rows.length<=1024);
  const fitted=dims.map(n=>fit(rows,n));
  const buffer=new Int32Array(rows.length*width);
  rows.forEach((t,j)=>buffer.set(t,j*width));
  const raw=Buffer.from(buffer.buffer),out=Buffer.from(Int32Array.from(fitted.flat()).buffer);
  if(check){
   const input=Buffer.concat(dims.flatMap(n=>[Buffer.from(Int32Array.of(rows.length,n).buffer),raw]));
   const native=execFileSync('build/130/kernel',{input});
   assert(native.equals(out),'C++ weights differ');
   new Int32Array(m.memory.buffer,m.input(),buffer.length).set(buffer);
   for(const w of fitted){
    assert.equal(m.learn(rows.length,w.length),w.length);
    assert.deepEqual([...new Int32Array(m.memory.buffer,m.output(),w.length)],w);
   }
  }
  jobs+=dims.length;
  return {count:rows.length/2,input:hash(raw),weights:hash(out),fitted};
 }
 function train(d){
  const {fit:group}=sets[d],v=vectors(d,true);
  assert.equal(group.length,v.size);
  const resolver=[],folds=[];
  for(const {train,validate} of partition(group)){
   assert(validate.every(t=>train.every(u=>t.rev!==u.rev&&t.id!==u.id)));
   const {fitted,...meta}=job(engine(train,[],v).training(),[sparse,width]);
   const {describe}=comparison(train,validate,v,fitted);
   const used=examples(validate);
   for(const [x,y] of used)resolver.push(describe(x,x).features,describe(x,y).features);
   folds.push({...meta,held:validate.map(x=>x.id),pairs:used.length});
  }
  const base=job(engine(group,[],v).training(),[sparse,width]);
  if(d)assert.deepEqual(base.fitted,prior[d-1].models);
  const judge=job(resolver,[dimension]);
  return {folds,base,judge};
 }
 const models=sets.map((_,d)=>train(d));
 assert.equal(jobs,39);
 return models;
}
if(import.meta.main){
 const models=trainer(true),out=JSON.stringify(models)+'\n';
 write('build/130/models.json',out);
 if(process.argv.includes('--verify'))assert.equal(hash(out),hash(read('resolve130/models.json')));
 console.log('39 fits reproduced in JavaScript, native C++ and Wasm',models.map(m=>m.judge.count),'out-of-fold pairs',hash(out));
}
