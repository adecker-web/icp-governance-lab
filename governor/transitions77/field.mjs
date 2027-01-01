import assert from 'node:assert/strict';
import {Principal} from '@icp-sdk/core/principal';
import {isDeepStrictEqual as same} from 'node:util';
import {clean} from '../equivalence74/features.mjs';
import {decodePayload} from './requests.mjs';
import {simulate} from './model.mjs';
import {ns,span} from './history.mjs';

const rev=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const principal=x=>typeof x==='string'&&x.length>10&&Principal.fromText(x).toText()===x;
const members=x=>Array.isArray(x)&&x.every(principal)&&new Set(x).size===x.length;
function bp(n){
 assert.ok(Number.isFinite(n)&&n>=0&&n<=1&&Math.round(1e4*n)/1e4===n);
 return Math.round(n*1e4);
}
function exact(obj,keys){assert.deepEqual(Object.keys(obj).sort(),keys.split(' ').sort())}
export function input(row,before,direct,features){
 const {id,kind,args:a,filed}=row;
 if(!direct||direct[0]!==id||!['matched','unavailable'].includes(direct[1]))return {id,exclude:'source'};
 if(kind==='motion')return {id,vector:[3]};
 if(!before)return {id,exclude:'prestate'};
 const prior=before.value;
 try{
  assert.ok(Number.isInteger(filed)&&BigInt(before.ns)>0n&&BigInt(before.ns)<ns(filed));
  assert.match(before.digest,/^[a-f0-9]{64}$/);
  if(direct[1]==='matched'){
   const p=direct[2];
   if(kind==='engine')assert.deepEqual(a,p);
   else{
    assert.equal(p[0],kind==='guest'?11:31);
    assert.deepEqual(decodePayload(p[0],Buffer.from(p[1],'base64')),a);
   }
  }
  const bits=features.get(clean(row.title));
  assert.match(bits,/^[01]{128}$/);
  const group=parseInt([0,11,28,44].map(k=>bits[k]).join(''),2);
  const fresh=Number(ns(filed-span)<=BigInt(before.ns));
  let vector,target,stage;
  if(kind==='guest'){
   exact(a,'replica_version_id subnet_id');
   target=a.replica_version_id;
   assert.ok(principal(a.subnet_id)&&rev(prior)&&rev(target));
   vector=[1,1,prior===target?1:2];stage=Number(prior===target);
  }else if(kind==='members'){
   exact(a,'node_ids_add node_ids_remove subnet_id');
   const add=a.node_ids_add,remove=a.node_ids_remove;
   assert.ok(principal(a.subnet_id)&&members(prior)&&members(add)&&members(remove));
   const dictionary=[...new Set([...prior,...add,...remove])].sort();
   const ids=x=>[...x].sort().map(z=>1+dictionary.indexOf(z));
   vector=[2,prior.length,add.length,remove.length,...ids(prior),...ids(add),...ids(remove)];
   target=dictionary.filter(x=>!remove.includes(x));stage=Number(add.length!==remove.length);
   assert.ok(same([...prior].sort(),prior));
  }else{
   assert.equal(kind,'engine');exact(a,'deployment_progress new_replica_version_id old_replica_version_id');
   assert.ok(Array.isArray(prior)&&prior.length===3);
   target=[a.old_replica_version_id,a.new_replica_version_id,a.deployment_progress];
   const names=[...new Set([...prior.slice(0,2),...target.slice(0,2)])];
   assert.ok(names.every(rev));
   const token=x=>1+names.indexOf(x);
   vector=[0,token(prior[0]),token(prior[1]),bp(prior[2]),token(target[0]),token(target[1]),bp(target[2])];
   stage=target[2]===0?0:target[2]===1?1:2;
  }
  const result=simulate(vector);
  if(result[0]!==1)return {id,exclude:'localRule',vector};
  if(kind==='members')assert.deepEqual(result.slice(1),target.map(x=>1+[...new Set([...prior,...a.node_ids_add])].sort().indexOf(x)));
  return {id,vector,target,x:[vector[0],stage*2+fresh,group],same:Number(same(prior,target))};
 }catch{return {id,exclude:'invalid'}}
}
