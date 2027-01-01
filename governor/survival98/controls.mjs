import {limits,end} from './model.mjs';
export const probes=[[],[0],[5000,4,1,1,1,1],[5000,0,2,0,1,1],[5000,0,2,1,0,1],
 ...limits.map((x,i)=>limits.map((_,j)=>i===j?x+1:0)),
 ...[1,2].flatMap(d=>[0,1,4999,5000,10000].flatMap((p,i)=>[0,1,21599,21600,43200,86400,172800,end(d)-1,end(d)].flatMap(t=>
 [[p,i,d,0,t,0],[p,i%4,d,1,t,0],[p,i%4,d,1,t,1]])))];
