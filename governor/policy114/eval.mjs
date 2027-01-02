import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {training,lines} from './train.mjs';
import {fit,distances,tags,select} from './reader.mjs';
import {fit as oldFit,scores as oldScores,argmax} from '../policy113/model.mjs';
const load=n=>JSON.parse(read(n+'.json')),data=load('policy113/vectors'),rule=load('policy114/fit');
assert.equal(createHash('sha256').update(read('policy114/fit.json')).digest('hex'),'6b2813b1955f07a616e39c9f5266369ca82aa8043c082e319173dde9c167491f');
const m=fit(training()),prior=oldFit(data.train),scale=rule.scale;
const used=new Set([...lines('policy113/lessons',10),...lines('policy114/extra',10)].map(s=>s.toLowerCase()));
function exam(name,src,n){
 const strings=lines(name,n),vec=load(src);
 assert.equal(vec.length,6*n);
 const predicted=strings.map((s,i)=>{
  assert(!used.has(s.toLowerCase()));used.add(s.toLowerCase());
  const z=vec[i],x=z.concat(tags(s));
  const terms=tags(s),l=argmax(terms);
  return [argmax(oldScores(prior,z)),select(distances(m,x,0)),
   terms.filter(t=>t===terms[l]).length===1?l:6,select(distances(m,x,scale))];
 });
 const metrics=['prior','expanded','terms','joint'].map((name,k)=>{
  const matrix=Array.from({length:6},()=>Array(7).fill(0));
  predicted.forEach((v,i)=>matrix[Math.floor(i/n)][v[k]]++);
  const right=matrix.map((v,i)=>v[i]);
  return {name,right,total:right.reduce((a,b)=>a+b),falseEconomic:matrix.slice(1).reduce((a,b)=>a+b[0],0),matrix};
 });
 console.log(name,metrics.map(r=>r.name+' '+r.total+' ('+r.right.join('/')+'), false economics '+r.falseEconomic));
 const changes=[0,0,0,0];
 predicted.forEach((v,i)=>{const y=Math.floor(i/n);changes[2*Number(v[0]===y)+Number(v[3]===y)]++});
 return {n,metrics,changes,predicted};
}
const old=exam('policy113/holdout','policy113/held',4),fresh=exam('policy114/exam','policy114/exam',12);
assert.equal(old.metrics[0].total,13);
assert.deepEqual(old.metrics[0].right,[0,3,3,2,3,2]);
write('build/114/evaluation.json',JSON.stringify({old,fresh})+'\n');
