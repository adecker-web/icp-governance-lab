import {codes} from '../intent92/model.mjs';
import {issue} from './model.mjs';
export const probes=[[],[5],[1,0,0,0,1,0,5000,1],[3,0,1,0,1,0,5000,1],[21,0,0,0,0,0,1,0],
 ...[0,1,2].map(issue),
 ...[21,2,4,2,1,2,10000,1].map((v,i)=>Array.from({length:8},(_,j)=>i===j?v+1:0)),
 ...codes.flatMap((x,i)=>[0,1,2,3,4,5,6,7,14,20].map(d=>
  [d,(d+i)%3,d<2?0:d===2?1:(d+i)%4+1,...x,d*500,Number(d===2)]))];
