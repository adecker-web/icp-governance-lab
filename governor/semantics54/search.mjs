import {planner} from './questions.mjs';
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';

function examine(branches){
 const {codes,start,choose,step,answer,limit}=planner(branches);
 assert.equal(choose(start,limit-1),null);
 const lengths={},leaves=new Set();
 let solved=0,empty=0,max=0;
 function tree(s,d){
  const j=choose(s,d);
  if(!s.length){empty++;return 0;}
  if(j===-1){solved++;return s[0][0];}
  assert.ok(d>0&&Number.isInteger(j)&&j>=0&&j<3*branches);
  return [j,tree(step(s,j,false),d-1),tree(step(s,j,true),d-1)];
 }
 const policy=tree(start,limit);
 function run(c,flip){
  let p=policy,h='';
  while(Array.isArray(p)){
   const yes=answer(c,p[0])!==(h.length===flip);
   h+=Number(yes);p=p[1+Number(yes)];
  }
  assert.ok(h.length<=limit&&h.length>flip&&!leaves.has(h));
  assert.equal(p,c);leaves.add(h);
  lengths[h.length]=(lengths[h.length]??0)+1;
  max=Math.max(max,h.length);
  return h.length;
 }
 for(const c of codes){
  const n=run(c,-1);
  // Before a first lie the path has to be the truthful path.
  for(let k=0;k<n;k++)run(c,k);
 }
 assert.equal(max,limit);assert.equal(solved,leaves.size);
 return {branches,policies:codes.length,triplicate:9*branches,limit,solved,empty,lengths,policy};
}
const checks=[1,2].map(examine);
const body=JSON.stringify(checks)+'\n';
if(existsSync('semantics54/questions.json'))assert.equal(body,readFileSync('semantics54/questions.json','utf8'));
mkdirSync('build/54',{recursive:true});
writeFileSync('build/54/questions.json',body);
for(const {policy,...s} of checks)console.log(s);
