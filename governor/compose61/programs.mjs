// Generate the same abstract cases for both vocabulary conditions. The
// renderer and reference interpreter never pass their indices to the reader.
import {predicates} from '../scope57/logic.mjs';
export const families=['Repeated edits','Interleaved rules','Reversed pairs','Long chains'];
export const ids=['amber','cedar'];
export function generate(){
 let seed=6102389;
 function draw(n){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return Math.floor(seed*n/4294967296);
 }
 const choice=()=>[draw(4),draw(16)];
 const gate=()=>[4+draw(2),draw(16),draw(8)];
 function edit(target,op=6+draw(4),test=gate()){
  return {target,op,word:draw(8),proposal:choice(),test};
 }
 const all=[];
 for(let block=0;block<4;block++)for(let i=0;i<(block===2?128:256);i++){
  const start=[choice(),choice()],a=draw(2),b=1-a;
  let steps;
  if(block===0){
   const cond=gate(),ops=[[7,8,9],[8,9,7],[9,7,8],[7,9,8]][i%4];
   steps=ops.map((op,k)=>edit(a,op,k===2?gate():cond));
  }else if(block===1){
   steps=[edit(a),edit(b),edit(a),edit(b)];
  }else if(block===2){
   const test=gate();
   steps=[edit(a,7,test),edit(b),edit(a,9,test)];
  }else steps=Array.from({length:8},()=>edit(draw(2)));
  all.push({block,start,steps});
  if(block===2)all.push({block,start,steps:steps.slice().reverse()});
 }
 return all;
}
export function render(p,words,names=ids){
 const cmd=([k,i])=>words[k][i]+' settlement';
 const rows=p.start.map((v,i)=>`Rule ${names[i]} | ${cmd(v)}.`);
 for(const {target,op,word,proposal,test:[k,i,j]} of p.steps)
  rows.push(`Edit ${names[target]} | ${words[op][word]} | ${cmd(proposal)} | ${words[k][i]} ${predicates[j]}.`);
 return rows.join('\n');
}
// Independent reference, with named effects and explicit Boolean tests.
const codes=['permit','ban','duty','waiver'];
const masks={none:0,permit:1,ban:2,duty:5,waiver:8};
const opposite={none:'none',permit:'ban',ban:'permit',duty:'waiver',waiver:'duty'};
export function reference(p,w){
 const audit=w===1||w===3,notice=w===2||w===3;
 const facts=[audit,notice,!audit,!notice,audit&&notice,audit||notice,!audit&&notice,audit||!notice];
 const state=p.start.map(([k])=>codes[k]);
 const snap=()=>state.map(k=>masks[k]);
 const log=[snap()];
 for(const e of p.steps){
  const [k,,idx]=e.test;
  if(facts[idx]===(k===4)){
   switch(e.op){
    case 6:break;
    case 7:state[e.target]='none';break;
    case 8:state[e.target]=opposite[state[e.target]];break;
    case 9:state[e.target]=codes[e.proposal[0]];break;
    default:throw Error('Invalid reference operation');
   }
  }
  log.push(snap());
 }
 return log;
}
