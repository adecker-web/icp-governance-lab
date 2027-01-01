// Test authoring and grading are separate from the interpreter and Lab.
// Labels below use possible actions at each state, no parser or fitted weights.
import assert from 'node:assert/strict';
import {lessons} from './lessons.mjs';
const tests=[[0],[1],[2],[0,1],[0,2],[1,2],[0,1,2],[0,1],[0,2],[1,2],[0,1,2],[0,1,2]];
const outside=[
 ['a signed authorization exists',0],['the embargo has expired',1],['the audit has concluded',2],
 ['the permit lacks a signature',3],['the embargo remains',4],['the review has yet to finish',5],
 ['the signatory gave consent',0],['the restriction has lapsed',1],['the inspection has concluded',2],
 ['sign-off was withheld',3],['the order is still binding',4],['the inspection is unfinished',5]
];
export function draw(commit){
 assert.match(commit,/^[0-9a-f]{40}$/);
 let seed=parseInt(commit.slice(0,8),16);
 const pick=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
 const mix=a=>{for(let i=a.length-1;i>0;i--){const j=pick(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const terms=lessons().map(r=>r.term),inputs=[],keys=[],seen=new Set();
 const phrase=k=>terms[k+6*pick(6)];
 function add(family,make){
  for(let tries=0;tries<400;tries++){
   const {text,decision,h,kind='rule'}=make();
   if(text.length>138||seen.has(text))continue;
   const id='p'+pick(1e9);
   const answers=Array.from({length:8},(_,s)=>decision?decision([s%2,Math.floor(s/2)%2,Math.floor(s/4)]):2);
   seen.add(text);inputs.push({id,text});keys.push({id,family,h,kind,answers});return;
  }
  throw Error('Insufficient independent combinations');
 }
 for(let h=0;h<12;h++)for(let j=0;j<4;j++)add('shared',()=>{
  const parts=mix(tests[h].map(phrase)),start=j%2?'Proceed exactly when ':'Proceed if and only if ';
  const text=start+(h===11?'at least two of ('+parts.join(', ')+')':parts.join(h<7?' and ':' or '))+'.';
  return {text,h,decision:b=>tests[h].filter(i=>b[i]).length>=(h===11?2:h<7?parts.length:1)?0:1};
 });
 for(let j=0;j<6;j++){
  const [x,y,z]=mix([0,1,2]);
  add('necessary',()=>({text:'Proceed only if '+phrase(x)+'.',decision:b=>b[x]?2:1}));
  add('sufficient',()=>({text:'Proceed if '+phrase(x)+' and '+phrase(y)+'.',decision:b=>b[x]&&b[y]?0:2}));
  add('unless',()=>({text:'Do not proceed unless '+phrase(x)+' or '+phrase(y)+'.',decision:b=>b[x]||b[y]?2:1}));
  add('negative',()=>({text:'Proceed exactly when not ('+phrase(x+3)+' or '+phrase(y)+').',decision:b=>b[x]&&!b[y]?0:1}));
  add('grouped',()=>({text:'Proceed exactly when '+phrase(x)+' or ('+phrase(y)+' and '+phrase(z+3)+').',decision:b=>b[x]||b[y]&&!b[z]?0:1}));
  add('mixed',()=>({text:'Proceed exactly when '+phrase(x)+' or '+phrase(y)+' and '+phrase(z)+'.',kind:'ambiguous'}));
  add('opposed',()=>({text:'Proceed if '+phrase(x)+'. Do not proceed if '+phrase(y)+'.',kind:'conflict'}));
  add('unknown',()=>({text:'Proceed exactly when '+outside[j][0]+' and '+phrase(y)+'.',kind:'unsupported'}));
 }
 assert.equal(inputs.length,96);assert.equal(new Set(inputs.map(i=>i.id)).size,96);
 const termsDraw=mix(outside.slice());
 return {inputs:mix(inputs),terms:termsDraw.map(t=>t[0]),key:{rows:mix(keys),terms:termsDraw.map(t=>t[1])}};
}
