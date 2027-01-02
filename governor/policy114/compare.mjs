// Evaluate frozen readers. Final set created after both fits were locked.
import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {inflateSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {training,lines} from './train.mjs';
import {fit,distances,tags,select} from './reader.mjs';
import {fit as fit113,scores,argmax} from '../policy113/model.mjs';
import {classify} from './predict.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex'),json=x=>JSON.parse(read(x+'.json'));
const data=json('policy113/vectors'),base=fit113(data.train),model=fit(training()),
 scale=json('policy114/fit').scale,head=json('policy114/ridge').head;
assert.equal(sha(read('policy114/ridge.json')),'3c82032903a424641864e54ed910e165b9f2de7c7e712f425bb216cd2eb5ef23');
export function vectors(n){
 const {digest,values}=json('policy114/pool-'+n),bin=inflateSync(Buffer.from(values,'base64'));
 assert.equal(sha(bin),digest);
 assert.equal(bin.length%2304,0);
 return Array.from({length:bin.length/2304},(_,i)=>Array.from({length:1152},(_,j)=>bin.readInt16LE(2304*i+2*j)));
}
if(import.meta.main){
 const rows=vectors('review'),last=vectors('confirm'),all=json('policy114/evaluation');
 const seen=new Set([...lines('policy113/lessons',10),...lines('policy114/extra',10)].map(s=>s.toLowerCase()));
 function run(name,n,source,x){
  const words=lines(source,n);
  const predicted=x.map((v,i)=>{
   const s=words[i].toLowerCase();assert(!seen.has(s));seen.add(s);
   const z=data.coords.map(j=>1024+v[j]);
   const a=argmax(scores(base,z)),b=select(distances(model,z.concat(tags(s)),scale));
   if(name!=='confirm'){
    assert.equal(a,all[name].predicted[i][0]);assert.equal(b,all[name].predicted[i][3]);
   }
   return [a,b,classify(head,v)];
  });
  const metrics=['Phase 113','Glossary','Whole sentence'].map((reader,k)=>{
   const cm=Array.from({length:6},()=>Array(6).fill(0));
   predicted.forEach((r,i)=>cm[Math.floor(i/n)][r[k]]++);
   const hits=cm.map((v,j)=>v[j]);
   return {reader,hits,total:hits.reduce((a,b)=>a+b),falseEcon:cm.slice(1).reduce((a,b)=>a+b[0],0),cm};
  });
  console.log(name,metrics.map(m=>[m.reader,m.total,m.hits[0],m.falseEcon]));
  return {n,predicted,metrics};
 }
 const output={old:run('old',4,'policy113/holdout',rows.slice(0,24)),
  fresh:run('fresh',12,'policy114/exam',rows.slice(24,96)),
  confirm:run('confirm',10,'policy114/confirm',last)};
 const packets=json('policy113/masked');
 let cursor=96;
 output.motions=packets.map(p=>({key:p.key,labels:p.clauses.map(()=>classify(head,rows[cursor++]))}));
 assert.equal(cursor,rows.length);
 write('build/114/comparison.json',JSON.stringify(output)+'\n');
}
