import {packet,evidence,settings} from './scenario.mjs';
import {advise} from './plan.mjs';
import archive from './archive.json' with {type:'json'};
const change=(row,i,n)=>row.map((v,k)=>k===i?n:v);
export const edit=(x,j,i,n)=>change(x,j,change(x[j],i,n));
const pair=archive.pairs[0];
export const sample=packet(pair,[4500,1,2,15,6,16,3,13,1,17,2,5,0]);
const demo=advise(sample),proof=evidence(sample,demo,0);
const scenarios=Array.from({length:24},(_,i)=>{
 const p=archive.pairs[(i*17)%archive.pairs.length];return packet(p,settings(p,i%4,Array.from({length:12},(_,j)=>i+3*j)),i%5,i%2)
});
export const probes=[[],[[]],[[0,0,0,1]],sample,...scenarios,
 ...[[0,2],[1,0],[2,121],[3,1],[3,2],[4,1],[5,14],[6,3],[7,5],[8,2]].map(([i,v])=>edit(sample,0,i,v)),
 edit(sample,1,0,0),edit(sample,2,0,1),edit(sample,3,0,0),edit(sample,4,1,2),
 edit(sample,5,0,10001),edit(sample,5,12,5),edit(sample,5,2,99),edit(sample,5,5,0)];
export const recoveries=[
 ...[sample,...scenarios].flatMap(x=>[0,1].map(z=>[x,evidence(x,advise(x),z)])),
 ...[[],[[]],[[0,0,0,1]],edit(proof,1,0,128),edit(proof,2,0,108),
 ...[[0,4],[1,1],[2,121],[3,1],[3,2],[4,1],[5,7],[5,14],[6,2],[7,1]].map(([i,v])=>edit(proof,0,i,v))].map(v=>[sample,v]),
 [edit(sample,0,3,1),[]],[[],[]]
];
