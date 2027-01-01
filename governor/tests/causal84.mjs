import assert from 'node:assert/strict';
import {replay,status,bits} from '../causal84/effect.mjs';
import {fit,review} from '../causal84/head.mjs';
import locked from '../causal84/lock.json' with {type:'json'};
import training from '../causal84/training.json' with {type:'json'};
import enc from '../replan83/features.json' with {type:'json'};
import {hash} from '../causal84/io.mjs';
const model=fit(training.rows.map(r=>r.slice(1)),enc.features);
assert.deepEqual(model,locked.model);
assert.equal(hash(JSON.stringify(locked.inputs.map(([id,,,,u])=>[id,model[u]]))),locked.forecasts);
assert.equal(new Set([...training.rows,...locked.inputs].map(r=>r[0])).size,training.rows.length+locked.inputs.length);
for(const t of model)for(const [j,v] of t.entries()){
 assert.ok(v[0]<=v[1]&&v[1]<=v[2]&&v[2]<=v[3]);
 for(let k=4;k<8;k++)assert.ok(v[k+4]<=v[k]&&v[k+8]<=v[k+12]&&(!j||t[j-1][k+4]>=v[k+4]));
}
// Independently enumerate paths on three membership bits and on single revisions.
let trees=0;
function oracle(kind,start,goal,history){
 const nodes=x=>kind===1?[x]:[1,2,3].filter(n=>x&(1<<(n-1)));
 const op=(s,t)=>{
  if(kind===1)return [1,t];
  const a=nodes(t&~s),b=nodes(s&~t);return [2,a.length,b.length,...a,...b];
 };
 let fact=goal,all=[start],exact=start,local=start;
 const x=[[1],nodes(start),op(start,goal)];
 for(const t of history){
  const add=t&~fact,drop=fact&~t;
  const take=z=>kind===1?t:(z&add)||(z&drop)!==drop?z:((z|add)&~drop)||z;
  all=all.flatMap(z=>z===fact?[t]:[z,take(z)]);
  exact=exact===fact?t:exact;local=take(local);
  x.push([0,...op(fact,t)]);fact=t;
 }
 const pool=[...new Set(all)],y=Number(fact===goal);
 const [v]=replay(x,a=>assert.deepEqual(a.map(String).sort(),pool.map(nodes).map(String).sort()));
 assert.deepEqual(v,[y,Number(!history.length),+(!pool.includes(fact)),+pool.some(z=>z!==fact),
  +(exact!==fact),+(local!==fact),pool.length,0,history.length,1+y-Number(pool.includes(goal)),
  1+y-Number(pool.every(z=>z===goal)),...nodes(fact)]);
 assert.ok(v[2]<=v[4]&&v[4]<=v[3]&&v[2]<=v[5]&&v[5]<=v[3]);trees++;
}
for(const kind of [1,2]){
 const n=kind===1?4:7;
 for(let i=1;i<=n;i++)for(let j=1;j<=n;j++)if(i!==j){
  const walk=h=>{oracle(kind,i,j,h);if(h.length<3)for(let v=1;v<=n;v++)if(v!==(h.at(-1)??j))walk([...h,v])};
  walk([]);
 }
}
const s=[[4],[1],[1,2]],z=replay([...s,[1,1,1],[2,1,2]]);
assert.deepEqual(z.map(status),[2,0,0,0]);assert.deepEqual(z.map(bits),[15,0,1,1]);
assert.deepEqual(z.map(v=>v.slice(9,11)),[[2,2],[1,1],[1,1],[1,1]]);
const overflow=[[1],[1],[2,1,0,2],...Array.from({length:6},(_,i)=>[0,2,1,0,i+3])];
assert.deepEqual(replay(overflow)[0].slice(2,11),[0,1,1,1,0,1,6,0,1]);
for(const x of [[],[[0],...s.slice(1)],[[1],[1],[1,1]],[[1],[1],[]],[...s,[4,1,3]],
 [...s,[2,1,3],[1,1,4]],[...s,[0,1,2]],[[1],[1],[2,0,1,1]],[[1],[1,2,40],[0,3,4,20]],
 [[1],[1],[2,1,0,0]],[[1],[1],[2,1,1,2,2]],[[1],[1],[1,2],[0,1]],[[1],[2],[1,3],[]]])assert.deepEqual(replay(x),[]);
const packet=[[1,2,0,0,0,0],[1],[1,2],[1]];
for(const [i,b,reason] of [[5,1,10],[5,2,11],[2,121,12],[4,1,9],[3,1,13]]){
 const x=structuredClone(packet);x[0][i]=b;assert.deepEqual(review(model,x),[[reason,reason===10?1:2,0]]);
}
assert.deepEqual(review(model,[]),[[0,2,0]]);assert.deepEqual(review(model,packet),[[5,2,1],...model[0]]);
console.log('Response trees',trees,'locked inputs',locked.inputs.length,'guard and censoring checks passed');
