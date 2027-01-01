// Release probabilities use basis points. Fit and calibration never read evaluation outcomes.
export const names=['phase88','family','language','recent','calibrated'];
export const recovery=['pooled','conditional','calibrated'];
export const stages=['Waiting','No start for 48h','Active','Short pause','Paused for 48h'];
const div=(n,d)=>Math.floor(n/d);
export const query=(r,day)=>[r.family,r.lm,...day];
export function examples(rows){
 return rows.map(r=>[r.family,r.y,...r.days.flatMap((d,i)=>[...d,...r.outcomes[i]])]);
}
export function fit(train,cal){
 const m=Array.from({length:145},()=>[0,0]);
 const add=(i,y)=>{m[i][0]+=y;m[i][1]++};
 for(const [pass,rows] of [train,cal].entries())for(const row of rows){
  const [f,adopt]=row;
  add(f+3*pass,adopt);
  if(!pass)add(6,adopt);
  for(let i=2;i<row.length;i+=7){
   const [d,w,s,ask,y,week,close]=row.slice(i,i+7),route=s<2?0:s===2?1:2;
   if(!pass&&(route!==0||adopt)){
    if(route===0)add(7+d,1);
    add(28+route,y);add(31+route*21+d,y);add(94+route*7+w,y);
   }
   if(ask){
    const h=s===1?0:1;
    for(const [task,outcome] of [week,close].entries()){
     if(!pass){add(115+task,outcome);add(117+2*h+task,outcome)}
     add(121+12*pass+6*h+2*f+task,outcome);
    }
   }
  }
 }
 return m;
}
export function forecast(m,x){
 if(!Array.isArray(x)||x.length!==6||
   x.some((v,i)=>!Number.isInteger(v)||v<0||v>[2,10000,20,6,4,1][i]))return [[0]];
 const [f,lm,d,w,s,ask]=x;
 if(ask&&((s!==1&&s!==4)||d>14))return [[0]];
 const rate=(i,p=5000,k=2)=>div(10000*m[i][0]+k*p,m[i][1]+k);
 const type=rate(f),raw=div(4*type+lm,5);
 const adoption=[type,raw,rate(3+f,type,3),rate(3+f,raw,3)];
 const route=s<2?0:s===2?1:2;
 const atRisk=m[7+d][0]+1,all=m[6][0]+1;
 const remaining=adoption.map(a=>route?10000:div(10000*a*atRisk,a*atRisk+(10000-a)*all));
 const prior=rate(28+route);
 const timing=div(2*rate(31+route*21+d,prior,6)+rate(94+route*7+w,prior,8),3);
 const out=[[1,s,timing],adoption,remaining,remaining.map(a=>div(a*timing,10000))];
 if(!ask)return out;
 const h=s===1?0:1;
 for(let task=0;task<2;task++){
  const pool=rate(115+task),state=rate(117+2*h+task,pool,3);
  const cell=121+6*h+2*f+task;
  const specific=rate(cell,state,5);
  const adjusted=rate(cell+12,specific,4);
  out.push([pool,specific,adjusted]);
 }
 return out;
}
export const serial=(tag,m)=>'SSGI89 '+tag+'\n'+m.map(x=>x.join(',')+'\n').join('');
