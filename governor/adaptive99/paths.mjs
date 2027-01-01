// Restrict *release-average* excess Brier loss. Forecasts are in basis points.
// Arrival at a checkpoint remains at risk. The next-day interval is right-open.
import {marks} from '../survival98/model.mjs';
import {forecast} from './model.mjs';
import model from './model.json' with {type:'json'};
const day=86400;
export function scenarios(linked){
 const cutoffs=[...new Set([...marks,...marks.map(t=>t+day)])].sort((a,b)=>a-b);
 const unique=new Map();
 // Before 96 hours the target vector is constant between adjacent cutoffs.
 // The final finite cutoff represents later arrival by H. Infinity means no arrival.
 for(const time of [...cutoffs,Infinity]){
  const active=marks.filter(t=>t<=time);
  for(let switchAt=linked?1:active.length;switchAt<=active.length;switchAt++){
   const path=active.map((t,j)=>[j,Number(j>=switchAt),Number(time<Infinity),Number(time<t+day)]);
   unique.set(JSON.stringify(path),path);
  }
 }
 return [...unique.values()];
}
const interpolate=(a,b,i)=>Math.round(((32-i)*a+i*b)/32);
export function plan(x,weights,allowance,challenge){
 const paths=scenarios(x[3]),axes=[0,1];
 const choices=marks.map(t=>Array.from({length:x[3]&&t?2:1},(_,s)=>{
  const answers=forecast(model,[...x,t,s]).slice(5);
  const b=challenge(axes.map(k=>answers.map(v=>v[k])),weights);
  return axes.map(k=>Array.from({length:33},(_,i)=>interpolate(answers[4][k],b[k],i)));
 }));
 const options=axes.map(k=>{
  const accepted=[];
  for(let i=0;i<=32;i++){
   const worst=Math.max(...paths.map(path=>path.reduce((sum,[j,s,...ys])=>{
    const v=choices[j][s][k],y=ys[k]*10000;
    return sum+60/path.length*((v[i]-y)**2-(v[0]-y)**2);
   },0)));
   if(worst<=allowance[k])accepted.push({i,worst});
  }
  return accepted;
 });
 // Maximize the total number of steps toward the two challengers. Break ties
 // by favoring the smaller step, then the next-day step. Zero is always safe.
 let rank=-1,selected;
 for(const a of options[0])for(const b of options[1]){
  if(!choices.every(row=>row.every(([by,next])=>next[b.i]<=by[a.i])))continue;
  const priority=(a.i+b.i)*1089+Math.min(a.i,b.i)*33+b.i;
  if(priority>rank){rank=priority;selected=[a,b]}
 }
 const ticks=selected.map(v=>v.i),worst=selected.map(v=>v.worst);
 return {ticks,worst,scenarios:paths.length,apply:(t,s)=>axes.map(k=>choices[marks.indexOf(t)][s][k][ticks[k]])};
}
