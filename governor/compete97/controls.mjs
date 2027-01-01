import {limits} from './model.mjs';
export const probes=[[],[0],[6000,2,0,1,0],[6200,0,0,0,2],
 ...limits.map((x,i)=>limits.map((_,j)=>i===j?x+1:0)),
 ...[0,1,4999,5000,5001,9999,10000].flatMap(p=>[0,1,2,3].flatMap(c=>
  [0,1].flatMap(b=>[0,1].flatMap(w=>[0,1,2].map(s=>[p,c,b,w,s])))))];
