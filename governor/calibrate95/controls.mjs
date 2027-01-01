import {limits} from './model.mjs';
export const probes=[[],[1],[0,8000,3000,5000,6000,16,2],[0,8000,3000,2000,5000,0,15],
 ...limits.map((n,i)=>limits.map((_,j)=>j===i?n+1:0)),
 ...Array.from({length:216},(_,i)=>{
  const c=[0,4000,4999,5000,7500,10000][i%6],p=[0,4900,5000,10000][(i>>1)%4];
  const n=[0,1,4,5,13,52][Math.floor(i/6)%6];
  const lo=Math.max(0,c-i*18),hi=Math.min(10000,c+i*23);
  const flags=[0,0,1,2,4,8][Math.floor(i/36)]+16*Number(n<5)+32*Number(lo<5000&&hi>=5000)+64*Number(hi-lo>2000);
  return [i%3,p,c,lo,hi,flags,n];
 })];
