export const limits=[2,16,3,1,2,2,2,3,3];
export const reasons=['Source comparison incomplete','Predecessor unknown','Target outside tracked panel',
 'Target evidence conflicts or is incomplete','Fewer than five close examples','Range crosses 50%','Range wider than 20 points'];
export const why=flags=>reasons.filter((_,j)=>flags&(1<<j));
const valid=(x,b)=>Array.isArray(x)&&x.length===b.length&&b.every((v,j)=>
 Number.isSafeInteger(x[j])&&x[j]>=0&&x[j]<=v);
export function fit(rows){
 const seen=new Set();
 return rows.map(row=>{
  if(!valid(row,[1e9,1,...limits,1])||seen.has(row[0]))throw Error('Invalid release');
  seen.add(row[0]);
  return [...row.slice(2,11),1+2*row[1],row[11]];
 });
}
export function distance(x,r){
 const bits=x[1]^r[1];
 const code=x[1]===16||r[1]===16?2:Math.min(2,[1,2,4,8].filter(v=>bits&v).length);
 const costs=[2,0,1,1,1,2,2,2,2];
 return costs.reduce((sum,w,i)=>sum+(x[i]===r[i]?0:w),code);
}
export function forecast(m,x){
 if(!valid(x,[...limits,10000]))return [[0]];
 const prior=x[9];let den=200,num=prior*200,near=0,starts=0;
 const neighbors=m.map(r=>{
  const d=distance(x,r),w=Math.max(0,10-d)**2*r[9];
  den+=w;num+=10000*w*r[10];
  if(d<=4){near++;starts+=r[10]}
  return [w,r[10]];
 });
 const raw=Math.floor(num/den);
 let lo=raw,hi=raw;
 for(const [w,y] of neighbors){
  const p=Math.floor((num-10000*w*y)/(den-w));
  lo=Math.min(lo,p);hi=Math.max(hi,p);
 }
 const flags=[x[1]===16||x[2]===3,x[7]===3,x[8]===1,x[8]===3,
  near<5,lo<5000&&hi>=5000,hi-lo>2000].reduce((mask,b,i)=>mask+(b?1<<i:0),0);
 return [[1,raw,lo,hi,flags?prior:raw,flags],[near,starts,den-200]];
}
export const serial=(tag,m)=>'SSGI94 '+tag+'\n'+m.map(x=>x.join(',')+'\n').join('');
export const scaled=(p,t)=>Math.floor(p*t/10000);
export const delayed=['restart89','intent92','adoption93','raw','guarded'];
export const daily=['adoption93','raw','guarded'];
