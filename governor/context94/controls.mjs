import {limits} from './model.mjs';
export const probes=[[],[1],...[...limits,10000].map((n,j)=>Array.from({length:10},(_,k)=>k===j?n+1:0)),
 ...Array.from({length:192},(_,i)=>[i%3,i%17,i%4,i%2,(i>>2)%3,(i>>3)%3,(i>>4)%3,(i>>2)%4,(i>>4)%4,[0,4999,5000,10000][i%4]])];
