// x consists of the earlier estimate, wording class, evidence block, watch bit and follow-up state.
export const methods=['adoption93','raw94','guarded94','blend95','calibrated95','revision','final96','stress97','early97'];
export const followMethods=['carry','clock','confirmed'];
export const reasons=['Calibrated','Evidence incomplete or target present','Description unavailable','Competing release under review','Fewer than three votes','Would change side'];
export const limits=[10000,3,1,1,2];
const valid=(x,b)=>Array.isArray(x)&&x.length===b.length&&b.every((h,j)=>Number.isSafeInteger(x[j])&&x[j]>=0&&x[j]<=h);
export const rate=(sum,n)=>Math.floor((sum+5000)/(n+1));
function stats(values){
 const n=values.length,s=values.reduce((a,b)=>a+b,0),q=rate(s,n);
 const trials=[q,...values.map(v=>rate(s-v,n-1))];
 return [n,s,q,Math.min(...trials),Math.max(...trials)];
}
export function fit(rows){
 if(rows.length>52)throw Error('Too many releases');
 const buckets=[new Map(),new Map(),new Map(),new Map()],waiting=[];
 let last=0;
 for(const row of rows){
  if(!valid(row,[1e9,3,52,1,1]))throw Error('Malformed release');
  const [id,c,g,w,y]=row;
  if(id<=last||!g||c===1||(c&&w)||(!c&&buckets[0].has(g)))throw Error('Invalid training group');
  last=id;
  const v=buckets[c].get(g)??[0,0];
  buckets[c].set(g,[v[0]+10000*y,v[1]+1]);
  if(w)waiting.push(y*10000);
 }
 return [...buckets.map(b=>stats([...b.values()].map(([s,n])=>Math.floor(s/n)))),stats(waiting)];
}
export function early(model,p,c,block,watch){
 const [n,,r]=model[c],q=Math.floor((p+r)/2);
 const why=block?1:c===1?2:watch?3:n<3?4:(p<5000)!==(q<5000)?5:0;
 return [1,why?p:q,watch&&!block?Math.floor(p/2):p,why];
}
export function forecast(model,x){
 if(!valid(x,limits))return [[0]];
 const [p,c,block,watch,state]=x;
 if((c&&(watch||state))||(state===2&&!watch))return [[0]];
 const first=early(model,p,c,block,watch),q=first[1];
 const [n,,r,,hi]=model[4];
 const change=!block&&state>0&&q>=5000&&n>=3&&hi<5000;
 const clock=change?r:q,late=state===2?clock:q;
 return [first,[late,clock,Number(late!==q)],model[c],model[4]];
}
export const serial=(tag,m)=>'SSGI97 '+tag+'\n'+m.map(r=>r.join(',')+'\n').join('');
