import {end,hour} from '../survival98/model.mjs';
import {limits} from './model.mjs';
export const probes=[[],[1,0],[5000,0,1,0,0,5,1],[5000,1,1,1,1,0,1],[5000,2,2,0,0,end(2)+1,0],
 ...limits.map((max,j)=>[5000,0,1,0,0,1,0].map((v,k)=>k===j?max+1:v)),
 ...[1,2].flatMap(d=>[0,1,4999,5000,9999,10000].flatMap((p,i)=>[0,1,21599,6*hour,12*hour,24*hour,48*hour,72*hour,end(d)-1,end(d)].flatMap((t,j)=>
 [[p,i%4,d,0,j%2,t,0],[p,i%4,d,1,j%2,t,0],[p,i%4,d,1,i%2,t,1]])))];
