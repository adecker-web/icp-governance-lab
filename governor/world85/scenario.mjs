import {inspect} from './plan.mjs';
export const profiles=['Low exposure','Moderate','High','Severe'];
// Integer stress inputs, all hypothetical. No observed outcome enters the packet.
export function settings(pair,level,bytes){
 const n=pair.fields[0].length,margin=Math.floor((n-1)/3);
 const take=(i,low,high)=>low+bytes[i]%(high-low+1);
 const down=Math.max(0,margin-take(0,0,2));
 const base=take(1,8,17);
 return [[1000,3500,6500,9000][level],down,take(2,1,3),base,take(3,3,10),base+take(4,0,4),
  take(5,1,9),base+take(6,-3,5),take(7,1,3),take(8,8,69),take(9,1,5),take(10,2,9),
  take(11,0,Math.min(pair.fields[1][2],down))];
}
export function packet(p,e,method=0,fit=0){
 return [[fit,p.versions[0]-1,10,0,0,15,p.recent,method,p.order],...p.fields,e];
}
export function evidence(x,a,z){
 const w=inspect(x),j=a[1][0];
 return [[j,x[0][1]+1,10,0,0,15,z,Number(j===2)],j===0?w.next:w.s,j===1?w.rev:w.t];
}
