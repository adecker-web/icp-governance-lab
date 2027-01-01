// No outcome or proposal ID enters a prediction. One vote per normalized label within cue.
export const methods=['adoption93','raw94','guarded94','blend95','calibrated95','revision','final96'];
export const cues=['Base release','Unusable description','Other change','Explicit activation'];
export const reasons=['Stable reversal','Base release','Unusable description','Source or predecessor missing',
 'Target request present','No close context examples','Fewer than three labels','No change of side','Sensitive to one label'];
export const limits=[10000,3,15,52,3];
const valid=(row,bounds)=>Array.isArray(row)&&row.length===bounds.length&&
 bounds.every((v,i)=>Number.isSafeInteger(row[i])&&row[i]>=0&&row[i]<=v);
export function cue(doc){
 if(doc.kind===1)return 0;
 const s=doc.text.match(/^GuestOS .+? changes\. [^.]*\. (.+)$/i)?.[1]??'';
 if(doc.kind!==2||!doc.commits||(s.match(/[a-z]+/ig)??[]).length<2||/^no listed change/i.test(s))return 1;
 const action=/\b(enable|activate|turn on)\b/i;
 if(!action.test(s))return 2;
 if(!/^(enable|activate|turn on)\b/i.test(s)||/\b(disable|deactivate|turn off|instead of|unless|do not enable)\b/i.test(s))return 1;
 return 3;
}
export function fit(rows){
 if(rows.length>52)throw Error('Excess training rows');
 let last=0;const buckets=new Map();
 for(const row of rows){
  if(!valid(row,[1e9,3,52,1])||row[0]<=last||row[1]<2||!row[2])throw Error('Invalid training row');
  const [id,code,label,y]=row;last=id;
  const key=code*100+label;
  const value=buckets.get(key)??[code,label,0,0];
  value[2]+=10000*y;value[3]++;buckets.set(key,value);
 }
 return [...buckets.values()].map(([c,g,y,n])=>[c,g,Math.floor(y/n),n]);
}
export const calibrate=q=>Math.floor((3*q+5000)/4);
export function forecast(m,x){
 if(!valid(x,limits))return [[0]];
 const [p,code,flags,near,target]=x;
 if((flags&12)!==(target===1?4:target===3?8:0))return [[0]];
 const list=m.filter(r=>r[0]===code);
 const n=list.length,s=list.reduce((a,r)=>a+r[2],0);
 const q=Math.floor((2*p+s)/(n+2));
 const values=[q,...list.map(r=>Math.floor((2*p+s-r[2])/(n+1)))];
 const lo=Math.min(...values),hi=Math.max(...values);
 const why=code===0?1:code===1?2:flags&3?3:target?4:!near?5:n<3?6:
   (q<5000)===(p<5000)?7:lo<5000&&hi>=5000?8:0;
 const raw=why?p:q,final=why?p:calibrate(raw);
 return [[1,raw,final,why],[n,s,q,lo,hi]];
}
export const serial=(tag,m)=>'SSGI96 '+tag+'\n'+m.map(r=>r.join(',')+'\n').join('');
