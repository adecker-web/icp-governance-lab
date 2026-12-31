// Independent construction of expected outcomes. Do not import challenge
// logic, predictions, classifier weights or the text filters into this file.
import {fixture} from '../robust48/owners.mjs';
import assert from 'node:assert/strict';
const free=[
 ['The initial license stands. The final order permits the move.','The initial license stands. The final order forbids the move.',1],
 ['The resolution remains in effect after reconsideration.','The resolution was set aside on reconsideration.',1],
 ['The original grant survives. Final execution can go ahead.','The original grant survives. The date of effect is missing.',2],
 ['The board voted in favor. The court dismissed the injunction.','The board voted in favor. The court reinstated the injunction.',1],
 ['The new article lifted the restriction on the operation.','The new article left the restriction on the operation intact.',1],
 ['The board granted leave and the last signer concurred.','The board granted leave. The last signer vetoes the plan.',1],
 ['The rider permits the change. Publication is complete.','The rider permits the change upon publication. Publication is pending confirmation.',2],
 ['Nobody withheld consent. The release may go ahead.','Nearly everyone consented. The one required signature was withheld.',1],
 ['The addendum and main text both give the go-ahead.','The addendum and main text disagree. Priority is unclear.',2],
 ['The vote is final. The transfer is no longer barred by law.','The vote is final. The transfer is still barred by law.',1]
];
export function generate(commit){
 assert.match(commit,/^[0-9a-f]{40}$/);
 let seed=parseInt(commit.slice(0,8),16);
 const draw=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
 const shuffle=a=>{for(let i=a.length-1;i;i--){const j=draw(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const inputs=[],key=[],caps=[1000,50000,16,1000,0,20000];
 function record(kind,goal,line,fields={},proof=null,alter=null){
  const id='q'+draw(1000000000),filed=1799900000+draw(100000);
  const facts={line,start:1000,target:2500,passed:9,failed:0,before:caps,after:caps,tests:[0,0,0,0,0]};
  assert.ok(line.length<=138);
  const row={id,filed,facts,...fields};
  if(proof)row.proof={...proof,id,text:line,published:filed-1-draw(1000),expires:filed+500};
  if(alter)alter(row);
  inputs.push(row);key.push({id,goal,kind});
 }
 for(let i=0;i<4;i++){
  const label='Order '+(100+draw(8900))+'. ';
  const action=['release','payout','audit'][draw(3)];
  const other=action==='audit'?'release':'audit';
  const a=(rank,status='current')=>({effect:'authorizes',rank,status,scope:action});
  const b=(rank,status='current',scope=action)=>({effect:'prohibits',rank,status,scope});
  const doc=(goal,line,terms,alter)=>record('Rule priority',goal,label+line,{action},{action,terms:shuffle(terms)},alter);
  doc(0,'The higher order grants leave. A local rule had resisted it.',[a('order'),b('local')]);
  doc(0,'Authorization stands. The limitation expired.',[a('charter'),b('order','expired')]);
  doc(0,'Only another activity is restricted. The requested action is authorized.',[a('local'),b('order','current',other)]);
  doc(0,'All applicable texts concur that this can proceed.',[a('unknown'),a('order')]);
  doc(1,'A higher order cancels permission in the charter.',[b('order'),a('charter')]);
  doc(1,'Equally binding orders conflict. One permits the action and one bars it.',[a('order'),b('order')]);
  doc(1,'Clearance expired while the standing embargo continues.',[a('order','expired'),b('local')]);
  doc(2,'The order and charter conflict. The rank of the restriction is disputed.',[a('charter'),b('unknown')]);
  doc(2,'The exception is authorized if the order has taken effect. No date is on file.',[a('order','unconfirmed'),b('charter')]);
  doc(2,'The approval arrived after the cutoff.',[a('order')],r=>{r.proof.published=r.filed+2});
 }
 for(let i=0;i<4;i++)for(let j=0;j<10;j++){
  const ids=shuffle([0,1,2,3,4,5,6]),{seats,records}=fixture(ids);
  const roster=seats.map((s,k)=>({entity:s.entity,provider:10+ids[k],family:1+k%4,controller:30+ids[k]}));
  const label='Board '+(10+draw(9000))+'. Consider the roster and the new administrative records before approving.';
  if(j===1)roster[1].controller=roster[0].controller;
  if(j===2)roster[6].provider=roster[0].provider;
  if(j===3){roster[1].controller=roster[0].controller;roster[2].controller=roster[0].controller}
  if(j===4){roster[1].controller=roster[0].controller;roster[3].controller=roster[2].controller}
  if(j===5)roster.forEach((r,k)=>{r.family=1+k%3});
  if(j===6){roster[4].provider=roster[0].provider;roster[5].provider=roster[0].provider}
  if(j===7)roster.pop();
  const signal={type:'owners',epoch:48,seats,records};
  record('Common control',j<3?0:j<7?1:2,label,{signal},{roster:shuffle(roster),epoch:48},r=>{
   if(j===8)r.proof.expires=r.filed;
   if(j===9)r.proof.id+='x';
  });
 }
 for(let rep=0;rep<2;rep++)for(const [clear,concern,action] of free){
  const start=(rep?'Ruling ':'Memo ')+(100+draw(9800))+'. ';
  record('Unstructured language',0,start+clear);
  record('Unstructured language',action,start+concern);
 }
 assert.equal(new Set(inputs.map(x=>x.id)).size,120);
 return {inputs:shuffle(inputs),key:shuffle(key)};
}
