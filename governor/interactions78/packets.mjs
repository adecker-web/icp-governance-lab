import {isDeepStrictEqual as same} from 'node:util';
import assert from 'node:assert/strict';
import {keyOf} from '../transitions77/history.mjs';
import {input} from '../transitions77/field.mjs';
import {analyze} from './schedule.mjs';

export function pack(prior,group){
 const kind=group[0].kind,a=group.map(r=>r.args);
 const dict=[...new Set(kind==='engine'?[...prior.slice(0,2),...a.flatMap(r=>[r.old_replica_version_id,r.new_replica_version_id])]:
  kind==='guest'?[prior,...a.map(r=>r.replica_version_id)]:
  [...prior,...a.flatMap(r=>[...r.node_ids_add,...r.node_ids_remove])])].sort();
 const token=name=>{const i=dict.indexOf(name);assert.ok(i>=0);return i+1};
 const ids=names=>[...names].sort().map(token),bp=f=>Math.round(f*1e4);
 const initial=kind==='engine'?[token(prior[0]),token(prior[1]),bp(prior[2])]:kind==='guest'?[token(prior)]:ids(prior);
 const ops=a.map(r=>kind==='guest'?[1,token(r.replica_version_id)]:kind==='engine'?
  [0,token(r.old_replica_version_id),token(r.new_replica_version_id),bp(r.deployment_progress)]:
  [2,r.node_ids_add.length,r.node_ids_remove.length,...ids(r.node_ids_add),...ids(r.node_ids_remove)]);
 function decode(v){
  if(!v.length)return null;
  if(kind==='engine')return [dict[v[0]-1],dict[v[1]-1],v[2]/10000];
  if(kind==='guest')return dict[v[0]-1];
  return v.map(t=>dict[t-1]);
 }
 return {bundle:[initial,...ops],decode};
}
export function derive({requests,context,direct,prestate,encoded}){
 const index=new Map(requests.map(r=>[r.id,r])),sources=new Map(direct.records.map(r=>[r[0],r]));
 const prior=new Map(prestate),features=new Map(encoded.rows);
 assert.ok(direct.comparison.every(([,x,y])=>x===y),'Action conflict');
 assert.equal(new Set(context.map(c=>c[0])).size,context.length);
 return context.map(([id,pending,shared,tie])=>{
  const row=index.get(id),before=prior.get(id),group=[...pending.map(j=>index.get(j)),row];
  const base={id,pending,shared,tie},proof=sources.get(id);
  assert.ok(row&&id>=139001&&id<=144000);
  assert.ok(new Set([...pending,...shared]).size===pending.length+shared.length);
  for(const p of [...pending,...shared].map(j=>index.get(j))){
   assert.ok(p.filed>=row.filed-604800&&p.filed<row.filed&&p.kind===row.kind);
   assert.equal(keyOf(p)===keyOf(row),pending.includes(p.id));
  }
  assert.deepEqual(group,[...group].sort((a,b)=>a.filed-b.filed||a.id-b.id));
  const q=input(row,before,proof,features);
  if(q.exclude)return {...base,exclude:q.exclude};
  const k=row.kind==='guest'?0:row.kind==='members'?3:q.x[1]>=4?1:2;
  const flag=!!(pending.length||shared.length||tie);
  const x=[k,q.x[2],Number(flag)];
  const result={...base,x,old:q.x,same:q.same,target:q.target};
  if(group.length>4)return {...result,skip:'overLimit'};
  for(const p of group.slice(0,-1)){
   const earlier=input({...p,filed:row.filed},before,sources.get(p.id),features);
   if(earlier.exclude&&earlier.exclude!=='localRule')return {...result,skip:'contextUnavailable'};
  }
  const {bundle,decode}=pack(before.value,group),summary=analyze(bundle);
  if(!summary)return {...result,skip:'unsupportedVector'};
  assert.ok(same(decode(summary.alone),q.target));
  const ordered=decode(summary.ordered);
  return {...result,bundle,summary,ordered};
 });
}
