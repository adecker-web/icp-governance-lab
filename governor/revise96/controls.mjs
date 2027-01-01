import {limits} from './model.mjs';
export const probes=[[],[0],[8000,2,0,4,1],[6000,3,4,6,0],
 ...limits.map((x,i)=>limits.map((_,j)=>i===j?x+1:0)),
 ...[0,1,4999,5000,5001,9999,10000].flatMap(p=>[0,1,2,3].flatMap(c=>
  [[0,0],[1,0],[2,0],[4,1],[0,2],[8,3],[3,0],[10,3]].flatMap(([flags,t])=>
   [0,1,52].map(n=>[p,c,flags,n,t]))))];
