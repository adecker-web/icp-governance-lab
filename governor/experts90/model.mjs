import frozen from '../stall89/model.json' with {type:'json'};
import {forecast as prior} from '../stall89/model.mjs';
export const names=['phase88','stat89','phase89','age','depth','pace','equal','noLM','adaptive'];
export const experts=['Phase 89','Age','Depth','Pace'];
export const query=(r,day)=>[r.family,r.lm,...day];
export const examples=rows=>rows.flatMap(r=>r.days.map((day,d)=>[...query(r,day),r.y,r.daily[d]]));
export const base=frozen.slice(0,115);
export const grid=[];
for(let a=4;a>=0;a--)for(let b=4-a;b>=0;b--)for(let c=4-a-b;c>=0;c--)grid.push([a,b,c,4-a-b-c]);
const band=d=>d<1?0:d<=3?1:d<=7?2:d<=13?3:4;
const mix=(v,w)=>Math.floor(v.reduce((a,n,i)=>a+n*w[i],0)/4);
function parts(m,[f,lm,d,w,s,b,v],calibrated){
 const [meta,,remain]=prior(m,[f,lm,d,w,s,0]);
 const rate=(i,p,k)=>Math.floor((10000*m[i][0]+k*p)/(m[i][1]+k));
 const state=rate(115+s,meta[2],10);
 const age=rate(120+21*s+d,state,5);
 const depth=rate(231+7*b+w,rate(225+b,state,10),7);
 const pace=rate(279+5*v+band(d),rate(273+v,state,10),7);
 const scale=a=>[meta[2],age,depth,pace].map(p=>Math.floor(p*a/10000));
 return [scale(remain[calibrated?3:1]),scale(remain[2])];
}
export function fit(train,cal){
 // Use original timing cells as an immutable prior. No calibration targets enter the router inputs.
 const m=[...base,...Array.from({length:194},()=>[0,0])];
 const add=(i,y)=>{m[i][0]+=y;m[i][1]++};
 function learn(rows){
  for(const [,,d,w,s,b,v,adopt,y] of rows){
   if(s<2&&!adopt)continue;
   for(const i of [115+s,120+21*s+d,225+b,231+7*b+w,273+v,279+5*v+band(d)])add(i,y);
  }
 }
 learn(train);
 const loss=Array.from({length:5},()=>grid.map(g=>62500*g.reduce((a,x)=>a+x*x,0)));
 for(const row of cal){
  const [p]=parts(m,row,false),s=row[4];
  grid.forEach((g,j)=>{loss[s][j]+=(mix(p,g)-row[8]*10000)**2});
 }
 learn(cal);
 return m.concat(loss.map(v=>grid[v.indexOf(Math.min(...v))]));
}
export function forecast(m,x){
 const max=[2,10000,20,6,4,5,5];
 if(!Array.isArray(x)||x.length!==7||x.some((v,i)=>!Number.isInteger(v)||v<0||v>max[i]))return [[0]];
 const [,,,,s,b,v]=x;
 if((s<2)!==(b===0)||(s===2)!==(v>0)||v>b)return [[0]];
 const [p,stat]=parts(m,x,true),weights=m[309+s];
 return [[1,s,b,v],weights,p,[mix(p,[1,1,1,1]),mix(stat,weights),mix(p,weights)]];
}
export const serial=(tag,m)=>'SSGI90 '+tag+'\n'+m.map(x=>x.join(',')+'\n').join('');
