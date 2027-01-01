// Within each direction the archive has at most ten subjects.
// 2520 is divisible by every possible family size, so means are exact.
const U=2520;
const nat=(x,k)=>Number.isSafeInteger(x)&&x>=0&&x<=k;
export function fit(rows){
 if(!Array.isArray(rows)||rows.length>20)throw Error('Invalid archive size');
 const m=[],counts=[0,0,0];
 for(const v of rows){
  if(!Array.isArray(v)||v.length!==4||!v.every((x,i)=>nat(x,[10,2,3,1][i])))throw Error('Invalid lesson');
  const [g,r,c,y]=v;
  if(!g||!r||c<2||++counts[r]>10)throw Error('Invalid family, role or class');
  let a=m.find(t=>t[0]===g&&t[1]===r&&t[2]===c);
  if(!a){a=[g,r,c,0,0];m.push(a)}
  a[3]++;a[4]+=y;
 }
 return m;
}
export function valid(m,x){
 if(!Array.isArray(x)||x.length<5||x.length>15)return false;
 const [r,c,j,p,q,...skip]=x;
 if(![r,c,j,p,q].every((v,i)=>nat(v,[2,3,5,10000,10000][i]))||p<q)return false;
 if(!r)return !c&&!skip.length;
 return c>=2&&skip.every((v,i)=>nat(v,10)&&v>(skip[i-1]??0)&&m.some(t=>t[0]===v));
}
function contrast(rows){
 const totals=[0,0],groups=[0,0];
 for(const [,,c,n,y] of rows){
  totals[c-2]+=U*y/n;groups[c-2]++;
 }
 const [b,a]=groups;
 const gap=a&&b?Math.trunc(10000*(totals[1]*b-totals[0]*a)/(U*a*b)):0;
 return {gap,groups};
}
export function stress(m,role,skip=[],joint=false){
 const rows=m.filter(t=>t[1]===role&&!skip.includes(t[0]));
 const {gap,groups}=contrast(rows),gaps=[gap];
 const flip=pool=>pool.forEach(([g,r,c,n,y],i)=>{
  for(let k=0;k<n;k++){
   const sample=pool.slice();
   sample[i]=[g,r,c,n,y+(k<y?-1:1)];
   gaps.push(contrast(sample).gap);
  }
 });
 flip(rows);
 for(const family of new Set(rows.map(t=>t[0]))){
  const rest=rows.filter(t=>t[0]!==family);
  gaps.push(contrast(rest).gap);
  if(joint)flip(rest);
 }
 const lo=Math.min(...gaps),hi=Math.max(...gaps);
 const reason=!role?0:Math.min(...groups)<2?1:lo<=0&&hi>=0?2:3;
 return {gap,groups,lo,hi,count:gaps.length,reason};
}
export function predict(m,x,joint=false){
 if(!valid(m,x))return [0];
 const [r,c,,p,q,...skip]=x;
 const {gap,groups,lo,hi,count,reason}=stress(m,r,skip,joint);
 const act=d=>Math.max(q,Math.min(10000,p+Math.max(-1000,Math.min(1000,Math.trunc(d*(c===3?1:-1)/4)))));
 const robust=reason===3?act(lo>0?lo:hi):p;
 const nominal=reason>=2?act(gap):p;
 // Contrasts are offset by 10000 for an unsigned integer interface.
 return [1,robust,q,nominal,reason,...groups,10000+gap,10000+lo,10000+hi,count];
}
