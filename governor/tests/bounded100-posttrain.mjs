import assert from 'node:assert/strict';
import data from '../adaptive99/input.json' with {type:'json'};
import report from '../bounded100/report.json' with {type:'json'};
import saved from '../bounded100/posttrain.json' with {type:'json'};
import audit from '../bounded100/sensitivity.json' with {type:'json'};
const sum=a=>a.reduce((s,v)=>s+v,0);
const mean=a=>sum(a)/a.length;
const axes=[0,1],experts=[0,1,2,3];
const lessons=data.training.lessons;
const features=(j,c,l,s,context)=>context?[0,j+1,7+c,11+l+s]:[0];
function weights(theta,idx){
 const scores=experts.map(i=>Math.exp(sum(idx.map(j=>theta[j][i]))));
 return scores.map(v=>v/sum(scores));
}
// Use pairwise reward differences, equivalent to centering by the mean.
function train(k,context,split,binary){
 const sample=[];
 for(const [id,j,c,l,s,y,z,...v] of lessons){
  const p=v.filter((_,i)=>i%2===k),truth=[y,z][k];
  if(split&&p.every(n=>(n>=5000)===(p[0]>=5000)))continue;
  const r=p.map(n=>binary?Number((n>=5000)===Boolean(truth)):-Math.pow(n-10000*truth,2)/1e8);
  sample.push([id,features(j,c,l,s,context),r,60/lessons.filter(row=>row[0]===id).length]);
 }
 const denom=sum(sample.map(r=>r[3]));
 let theta=Array.from({length:context?14:1},()=>[0,0,0,0]);
 for(let i=0;i<128;i++){
  const next=theta.map(row=>row.map(v=>v*.99));
  for(const [,idx,r,a] of sample){
   const w=weights(theta,idx);
   for(const b of experts)for(let c=b+1;c<4;c++){
    const d=a/denom*w[b]*w[c]*(r[b]-r[c]);
    for(const j of idx){next[j][b]+=d;next[j][c]-=d}
   }
  }
  theta=next;
 }
 return {theta,n:sample.length,releases:new Set(sample.map(v=>v[0])).size};
}
for(const [name,ctx,split,hard] of [['all',false,false,false],['split',false,true,false],
 ['context',true,false,false],['contextSplit',true,true,false],['binarySplit',true,true,true]]){
 const models=axes.map(k=>train(k,ctx,split,hard));
 for(const [k,m] of models.entries()){
  const ref=saved.policies[name][k];
  assert.equal(m.n,ref.n);assert.equal(m.releases,ref.releases);
  m.theta.flat().forEach((v,i)=>assert.ok(Math.abs(v-ref.theta.flat()[i])<1e-9));
 }
 for(const row of report.rows)for(const obs of row.rows){
  const f=features(obs.j,row.x[1],row.x[3],obs.s,ctx);
  const [p,q]=models.map((m,k)=>Math.floor(1e-9+sum(weights(m.theta,f).map((w,j)=>w*obs.cols[k][j]))));
  const mid=Math.round((p+q)/2);
  assert.deepEqual(saved.checks[row.id][obs.j].predictions[name],p>=q?[p,q]:[mid,mid]);
 }
}
for(const [name,stats] of Object.entries(saved.metrics)){
 const ids=Object.keys(saved.checks).map(Number);
 for(const [key,subset] of [['fresh',ids.slice(0,6)],['replay',ids.slice(6)],['all',ids]]){
  for(const k of axes){
   const v=mean(subset.map(i=>mean(saved.checks[i].map(r=>(r.predictions[name][k]-10000*r.target[k])**2))))/1e8;
   assert.ok(Math.abs(v-stats[key][k])<1e-11);
  }
 }
 const at=ids.filter(i=>saved.checks[i][2]);
 assert.equal(at.length,14);
 for(const [index,key] of ['false','miss'].entries()){
  assert.deepEqual(at.filter(i=>{
   const r=saved.checks[i][2];
   return r.target[0]===index&&Number(r.predictions[name][0]>=5000)!==index;
  }),stats[key]);
 }
}
for(const [id,lo,hi,y] of audit.agreement.unanimous){
 assert.ok((hi<5000&&y===0)||(lo>=5000&&y===1));
 for(const pair of Object.values(saved.checks[id][2].predictions))assert.ok(pair[0]>=lo&&pair[0]<=hi);
}
assert.deepEqual(audit.agreement.split.map(v=>v[0]),[144740,144832,144946,144948]);
assert.equal(audit.omissions.length,14);
assert.equal(audit.omissions.filter(v=>v.betterInBothPeriods).length,8);
assert.deepEqual(saved.qualified,[]);assert.equal(saved.live,false);
console.log('Independently reproduced 10 policy fits, all 470 pairs of probabilities and the 12-hour tradeoff.');
