import {probes as earlier} from '../drafts82/fixtures.mjs';
import {proof} from './scenario.mjs';
export const request=(s,f)=>[[2,1],[11,11,0,0,0,0],s,f,s];
export const roll=request([1,2,0],[0,1,2,8000]);
export const add=request([1,2],[2,6,0,3,4,5,6,7,8]);
export const flags=(x,v)=>[x[0],v,...x.slice(2)];
export const probes=[[],[[]],[[0,2],[1,1,0,0,0,1]],roll,add,[[0,2],...roll.slice(1)],[[3,1],...add.slice(1)],
 ...earlier.map((x,i)=>[[i%3,i%2?6:1],...x.slice(0,4)])];
const fresh=proof(roll,1,[1,2,3500]);
const change=(i,value)=>{const a=structuredClone(fresh);a[0][i]=value;return a};
export const recoveries=[
 [roll,fresh],[roll,proof(roll,1,[1,2,8000])],[roll,proof(roll,1,[1,2,10000])],
 [roll,proof(roll,1,[1,2,1000])],[roll,proof(roll,1,[1,3,4500])],[roll,proof(roll,1,[1,2,2000])],
 [add,proof(add,1,[1,2,3,4,5,6,10])],[add,proof(add,1,[1,2,3,5,6,10])],
 [roll,change(6,1)],[roll,change(6,2)],[roll,change(5,1)],[roll,change(3,121)],
 [roll,change(1,99)],[roll,change(4,0)],[roll,change(2,12)],[roll,change(0,0)],
 [roll,[]],[[],[]],[roll,[[0,0,0,0,0,0,1]]],[flags(roll,[11,11,0,0,0,1]),fresh],
 ...[7,8,9,10].map(i=>[roll,change(i,0)]),
 [roll,proof(roll,2,[1,2,5200])],[roll,[[2,19,91,0,1,0,0,1,1,1,1],[1,2,4700],[15,19]]],
 [roll,[[2,19,91,0,1,0,0,1,1,1,1],[1,2,4700],[19,19]]]
];
