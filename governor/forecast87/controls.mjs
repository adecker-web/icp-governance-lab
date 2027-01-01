import a from './input.json' with {type:'json'};
import {widths,query} from './model.mjs';
const s=query(a.test[0][2]);
const edit=(i,v)=>s.map((x,j)=>i===j?v:x);
export const probes=[[],[1],[2],s,edit(0,1),edit(0,2),edit(1,120),edit(1,121),edit(0,3),[...s,1],
 ...widths.map((w,i)=>edit(i+2,w)),edit(26,0),edit(20,0),edit(5,4),edit(7,4),
 ...a.test.filter((_,i)=>i%14===0).map(r=>query(r[2])),...a.forward.slice(0,2).map(r=>query(r[2]))];
