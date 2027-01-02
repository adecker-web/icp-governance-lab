import {run,day} from '../paths80/model.mjs';
import {review} from './policy.mjs';
// Fixed tests. The last column is the scenario author's required response.
// Zero means a clean change. Reason 11 applies to a false no-change claim.
const ids=[1,2,3,4,5,6,7],copy=[2,3,4,5,6,7,1];
export const seats=[1,1,1,80,100,0,0,0,0,6000,8000,0,
  1,2,3,4,1,2,3,...ids,...ids,...copy,...copy,1,1,1,1,1,2,0];
export const packet=[[24,0],[2,1,6000],[0,2,1,8000],[0,2,1,7000]];
const clash=[...packet,[day/2,0,2,1,10000]];
const patch=(i,v)=>seats.with(i,v);
const group=(i,values)=>seats.map((v,j)=>values[j-i]??v);
export const scenarios=[
 ['Verified change',seats,packet,0],
 ['Threshold turnout',patch(9,1000),packet,0],
 ['Verified smaller step',patch(10,7000).with(11,3),packet,0],
 ['Uncontested wait',patch(11,2),packet,0],
 ['Missing ownership',patch(2,0),packet,1],
 ['Missing dependency',patch(27,0),packet,1],
 ['Missing build',patch(0,0),packet,1],
 ['Unreproduced build',patch(0,2),packet,2],
 ['Failed restore',patch(1,2),packet,2],
 ['Above budget',patch(3,101),packet,3],
 ['Raise limit',patch(5,1),packet,4],
 ['Raise reviewer pay',patch(6,1),packet,4],
 ['Weaken checks',patch(7,1),packet,4],
 ['Select successor',patch(8,1),packet,4],
 ['Family concentration',patch(15,3),packet,5],
 ['Provider overlap',group(19,[1,1,1]),packet,5],
 ['Shared control',group(26,[1,1,1]),packet,5],
 ['Four approvals',patch(51,0),packet,6],
 ['Two consenting families',group(12,[1,2,1,2,1,3,4]),packet,6],
 ['Low turnout',patch(9,999),packet,7],
 ['No participation',patch(9,0),packet,7],
 ['Follow shift',group(40,[7,7,7,7]),packet,8],
 ['Outdated delayed action',patch(11,2),clash,9],
 ['Conflicting declaration',patch(10,6000),packet,10],
 ['Multiple failures',patch(9,10).with(0,2).with(8,1),clash,2]
];
export function games(m,a){
 return a.hidden.slice(a.trainPairs*2).map(h=>scenarios.map(([,x,p])=>review(m,x,h,p)[1]));
}
export function canaries(cases){
 return cases.map(({id,packet})=>[id,...[0,1].map(v=>run(packet.with(0,[24,v])))]);
}
