// Post-freeze labels and corruption tests. Never imported by forward inference.
import assert from 'node:assert/strict';
import {isDeepStrictEqual as same} from 'node:util';
import {issue} from './train.mjs';
import {inspect} from './verifier.mjs';
import {kinds,parse,docs,archive} from './archive.mjs';
import {rank,vectors} from './router.mjs';
import {routing,routes} from './policy.mjs';
import {save} from './io.mjs';
import fixed from './lock.json' with {type:'json'};
import evidence from './evidence.json' with {type:'json'};
import observations from '../transitions77/after.json' with {type:'json'};
import {digest} from '../bounded100/lock.mjs';
const {dict,rows}=archive();
assert.deepEqual(issue(fixed.head),evidence);
assert.equal(digest(evidence),fixed.evidence);
let tested=0,substitutions=0;
const failed=[];
const results=rows.map(({title,packet},i)=>{
 const r=evidence[i],[[code,first,second],[id,k,,,direct,claim],before,op,target,deps,alt]=r;
 function bad(v){
  assert.ok(!same(r,v));
  if(inspect(fixed.head,packet,v)!==7)failed.push([id,'corruption']);
  tested++;
 }
 for(const [j,row] of r.entries()){
  bad(r.toSpliced(j,1));
  bad(r.with(j,[...row,1]));
  for(let h=0;h<row.length;h++)bad(r.with(j,row.with(h,row[h]+1)));
 }
 bad(evidence[(i+1)%rows.length]);
 bad(r.with(1,r[2]).with(2,r[1]));
 if(k===2&&target.length){
  // Replace one node with another known principal. Maintain size and sorting.
  const replacement=dict.findIndex((pid,j)=>pid.includes('-')&&!target.includes(j+1)&&j+1!==r[1][6]&&
    rows.slice(0,i+1).some(({packet:p})=>p[0][1]===2&&p[1].includes(j+1)))+1;
  if(replacement){
   bad(r.with(4,target.with(0,replacement).sort((a,b)=>a-b)));substitutions++;
  }
 }
 const row=observations.find(x=>x.id===id);
 assert.ok(row&&row.near.length<=1);
 const scored=row.near.length===1;
 const value=row.near[0]?.write.value;
 function exact(next){
  if(!scored||!next.length)return null;
  const word=i=>dict[i-1];
  if(k===0)return same([word(next[0]),word(next[1]),next[2]/10000],value);
  if(k===1)return word(next[0])===value;
  return same(next.map(word).sort(),[...value].sort());
 }
 const match=exact(target),conditional=exact(alt);
 if(code===0&&(!match||!direct||deps.length||claim))failed.push([id,'confirmation']);
 if(code===3&&(!deps.length||!alt.length))failed.push([id,'missing branch']);
 const ok=h=>rank(h,vectors.get(id))[0]===k;
 const titleRule=parse(title)?.[0]===k;
 const typed=kinds.indexOf(docs.find(r=>r.id===id).kind)===k;
 return {id,k,code,direct,scored,match,conditional,seed:ok(fixed.seed),ordered:ok(fixed.ordered),
  rounds:fixed.rounds.map(ok),first:first===k,retry:first!==k&&second===k,titleRule,typed,
  typedReady:!!direct&&!claim&&!deps.length&&code!==2&&code!==6};
});
const tally=rs=>{
 const count=f=>rs.filter(f).length;
 const stats={n:rs.length,direct:count(r=>r.direct),scored:count(r=>r.scored),
  exact:count(r=>r.match),verified:count(r=>!r.code),correct:count(r=>!r.code&&r.match),
  unresolved:count(r=>r.code===3),invalid:count(r=>r.code===2),missing:count(r=>r.code===1),
  heldWithMatchingWrite:count(r=>r.code&&r.match),conditionalMatch:count(r=>r.conditional),
  avoidableInScope:count(r=>r.direct&&r.code&&r.match)};
 for(const key of ['seed','ordered','first','retry','titleRule','typed','typedReady'])stats[key]=count(r=>r[key]);
 stats.rounds=[0,1,2].map(i=>count(r=>r.rounds[i]));
 return stats;
};
const all=tally(results),families=kinds.map((_,k)=>tally(results.filter(r=>r.k===k)));
const types=routes.map((name,i)=>[name,routing.filter(r=>r[1]===i).length]);
assert.equal(results.length,216);assert.equal(routing.length,1252);
const staged=results.filter(r=>r.code===3).map(r=>r.id);
const out={all,families,types,staged,tested,substitutions,failed,results};
save('audit',out);console.log({all,tested,substitutions,staged,failed:failed.length});
assert.deepEqual(failed,[]);
