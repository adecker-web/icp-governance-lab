import {digest} from '../economics/format.mjs';
import {permits} from '../adapt47/review.mjs';
import {root,rules,fork,question} from './search.mjs';
import {scenario} from './owners.mjs';
import choices from './choices.json' with {type:'json'};
import compare from './compare.json' with {type:'json'};
import single from './single.json' with {type:'json'};
import bound from './bound.json' with {type:'json'};
import control from './control.json' with {type:'json'};

export const archive={choices,compare,single,bound,control};
const pins={
 choices:'262d280bf3f9586891ff4121355974036213f7288fce0e6d03e81eb09e580472',
 compare:'4b7b2255f0366d46e395ccf5fb06f3eacb0204bd6d58534499dc48f9ebf35e85',
 single:'d6c0d35ab2dfadafa8be32630e82d27f5094681de425bd3d86903d645d46bfbc',
 bound:'73acef37a913ec9227c036b83af092af80331c46fde054e22f15074892f2c3fc',
 control:'f888396dfb11242cc159be015abd4ddb179ddf50bb98ed24c175b22e59e3b008'
};
const require=(x,msg)=>{if(!x)throw Error(msg)};
export async function review(data=archive){
 for(const [name,pin] of Object.entries(pins)){
  const hash=await digest(new TextEncoder().encode(JSON.stringify(data[name])+'\n'));
  require(hash===pin,'Unexpected '+name);
 }
 for(const c of data.control.cases){
  const t=scenario(c.id);
  require(t.blind===c.blind&&['status','reason','resolved','support'].every(k=>t.outcome[k]===c[k]),'Evidence replay failed');
 }
 const overrides=new Map(data.choices.map(([node,q,k])=>[node,{q,k}]));
 require(overrides.size===data.choices.length&&rules.length===data.compare.targets,'Unexpected strategy');
 return {...data,overrides};
}

export function simulate(overrides,index,flip=0){
 require(Number.isInteger(index)&&index>=1&&index<=rules.length,'Unknown rule');
 require(Number.isInteger(flip)&&flip>=0&&flip<=19,'Invalid position');
 const target=rules[index-1],steps=[];
 let [a,b]=root(),node=1,panels=0;
 for(let i=1;a.length+b.length>1;i++){
  require(i<=19,'Exceeded budget');
  const ask=question(a,b,20-i,node,overrides);
  const left=rules[ask.q],right=ask.k===-1?null:rules[ask.k];
  const truth=right?permits(target,left)!==permits(target,right):permits(target,left);
  const answer=i===flip?!truth:truth;
  // The observer receives one bit. The hidden target is used only by the simulator.
  [a,b]=fork(a,b,ask)[+answer];
  node=2*node+(+answer);
  panels+=1+Number(!!right);
  steps.push({left,right,truth,answer,panels,clean:a.length,spent:b.length});
 }
 const found=a[0]??b[0];
 require(found===index-1&&flip<=steps.length,'Unreachable answer or wrong candidate');
 const mismatches=steps.flatMap(({left,right,answer},i)=>{
  const actual=permits(rules[found],left)!==(right?permits(rules[found],right):false);
  return answer===actual?[]:[i+1];
 });
 require(mismatches.length===Number(flip!==0)&&(mismatches[0]??0)===flip,'Incorrect error localization');
 return {index,steps,panels,estimate:rules[found],identified:mismatches[0]??0};
}
