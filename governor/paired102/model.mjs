// 1 = subject is parent, 2 = subject is child. Bit masks 0..3 denote the
// pair's final rollout status. Arrival slot 6 means absent through H.
const nat=(x,limit)=>Number.isSafeInteger(x)&&x>=0&&x<=limit;
export function fit(rows){
 if(!Array.isArray(rows)||rows.length>52)throw Error('Invalid training archive');
 return rows.map((v,i)=>{
  if(v.length!==4||!v.every(x=>nat(x,6)))throw Error('Invalid timing');
  const [role,c,a,b]=v;
  if(![1,2].includes(role)||![2,3].includes(c))throw Error('Invalid family');
  return [i+1,role,c,a,b,(a===6?0:role)+(b===6?0:3-role)];
 });
}
export function valid(m,x){
 if(!Array.isArray(x)||x.length<6||x.length>6+m.length)return false;
 const [role,c,j,s,p,q,...skip]=x;
 if(![role,c,j,s,p,q].every((v,i)=>nat(v,[2,3,5,1,10000,10000][i]))||q>p||(s&&!j))return false;
 if(!role)return !c&&!s&&!skip.length;
 return c>=2&&skip.every((n,i)=>nat(n,m.length)&&n>(skip[i-1]??0)&&m[n-1][1]===role);
}
const sum=a=>a.reduce((n,v)=>n+v,0);
export function joint(counts,role,seen){
 const weights=counts.map((n,i)=>seen&&!(i&(3-role))?0:2*n+1);
 const by=sum(weights.filter((_,i)=>i&role));
 return {weights,by:Math.floor(10000*by/sum(weights))};
}
export function effect(m,x,j,match){
 const [role,c,,state,p,q,...skip]=x,seen=match?state:0;
 const all=[0,0,0,0],same=[0,0,0,0],rows=[];
 for(const [id,r,k,a,b,y] of m){
  if(role!==r||skip.includes(id)||a<j||match&&Number(b<j)!==state)continue;
  rows.push([k,y]);all[y]++;if(c===k)same[y]++;
 }
 const rates=()=>[joint(same,role,seen).by,joint(all,role,seen).by];
 const [local,pooled]=rates(),gap=local-pooled;
 let sign=Math.sign(gap);
 for(const [k,y] of rows){
  all[y]--;if(k===c)same[y]--;
  const [a,b]=rates();
  if(Math.sign(a-b)!==sign)sign=0;
  all[y]++;if(k===c)same[y]++;
 }
 const n=sum(same),other=rows.length-n;
 // Reason codes: no edge, low support, unstable sign, eligible.
 const reason=!role?0:n<2||other<2?1:!sign?2:3;
 const step=reason===3?Math.max(-1000,Math.min(1000,Math.trunc(gap/2))):0;
 return [Math.min(10000,Math.max(q,p+step)),reason,local,pooled,...same,...all];
}
export function predict(m,x){
 if(!valid(m,x))return [0];
 const j=x[2],early=effect(m,x,0,false),wait=effect(m,x,j,false),pair=effect(m,x,j,true);
 return [1,pair[0],early[0],wait[0],x[5],...pair.slice(1),...early.slice(1,4),...wait.slice(1,4)];
}
// Cells are ordered by exposure, then outcome. No model is used for
// these finite-sample consistency bounds. Return integer numerators.
export function bounds([n00,n01,n10,n11]){
 const n=n00+n01+n10+n11;
 return n?{n,lower:-(n01+n10)||0,upper:n00+n11,
  observed:n00+n01&&n10+n11?n11/(n10+n11)-n01/(n00+n01):null}:null;
}
