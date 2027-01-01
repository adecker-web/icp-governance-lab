import inputs from './inputs.json' with {type:'json'};
import {widths} from './model.mjs';
const sample=[0,0,...inputs.test[0][5]];
const set=(i,n)=>sample.map((s,k)=>k===i?n:s);
export const controls=[[],[1],[2],sample,set(0,1),set(0,2),set(0,3),set(1,121),set(1,120),
 ...widths.map((d,i)=>set(i+2,d)),set(15,(sample[15]+1)%25),set(16,(sample[16]+1)%25),
 set(17,(sample[17]+1)%25),set(18,3),[...sample,0],
 ...inputs.test.filter((_,i)=>i%17===0).map(a=>[0,0,...a[5]])];
