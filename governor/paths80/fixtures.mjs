import {day,week,defaults} from './model.mjs';
export const demo=[
 {label:'A rollout followed by another increase',packet:[[24,0],[1,2,2000],[0,1,2,6000],[0,1,2,4000],[day/2,0,1,2,10000]]},
 {label:'Two releases on the same subnet',packet:[[24,0],[1],[1,2],[1,4],[day/4,1,3]]},
 {label:'A swap that depends on the new node',packet:[[24,0],[1,2,3],[2,1,1,4,1],[2,1,0,4],[2*day,2,1,1,5,4]]},
 {label:'Independent membership changes',packet:[[24,0],[1,2,3],[2,1,1,4,1],[2,1,0,4],[day/4,2,1,1,5,2]]},
 {label:'Restore the old revision at seven days',packet:[[24,0],[1],[1,2],[],[week,1,1]]},
 {label:'Two changes at one timestamp',packet:[[24,0],[1],[1,2],[1,4],[day,1,3],[day,1,5]]},
 {label:'No later changes',packet:[[24,0],[1],[1,2],[]]}
];
export const invalid=[[],[[24,0]],[[24,2],[1],[1,2],[]],[[0,0],[1],[1,2],[]],[[169,1],[1],[1,2],[]],
 [[24,0],[1],[1,1],[]],[[24,0],[1],[1,2],[1,2]],[[24,0],[1],[1,2],[1,1]],
 [[24,0],[1],[1,2],[2,1,0,3]],[[24,0],[1],[1,2],[],[week+1,1,3]],
 [[24,0],[1],[1,2],[],[day,1,3],[1,1,4]],[[24,0],[1],[1,2],[],[day,1,2]],
 [[24,0],[1,2,5000],[0,2,3,1000],[]],[[24,0],[1,2,0],[0,1,2,10001],[]],
 [[24,0],[1,2],[2,1,1,3,3],[]],[[24,0],[1,1],[2,1,1,3,1],[]],
 [[24,0],[1],[2,0,1,1],[]],[[24,0],[2,1],[2,1,0,3],[]],
 [[24,0],[1,2],[2,1,0,2],[]],[[24,0],[1,2],[2,1,1,3,4],[]],
 [[24,0],[1],[1,2],[],[]],[[24,0],[1],[1,2],[],...Array.from({length:33},(_,j)=>[j,1,j+3])]];
export const budgets=()=>{
 const out=[];
 for(const y of [1,5,10,20])for(const lag of [0,90,365])for(const share of [0,2500,10000])
 for(const reserve of [0,2500,10000])for(const annual of [100000,250000,1000000])
 for(const alt of [100000,250000])for(const setup of [0,1000000])out.push([y,lag,share,reserve,annual,alt,setup]);
 return out;
};
export const budgetCases=[[],[1],...[2,7,21].map(y=>[y,...defaults.slice(1)]),...[1,2,3,4,5,6].map(i=>defaults.with(i,30000000))];
export const flags=[[],[1],[0],[2],Array(10).fill(0),...Array.from({length:10},(_,i)=>Array(10).fill(0).with(i,1))];
