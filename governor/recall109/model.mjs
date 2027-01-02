// The first two rows describe the two teams. All subsequent rows are
// historical facts [origin, deadline, arrival second + 1 or 0, category,
// components, commits, frozen decoder score, four text counts].
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const div=(n,d)=>Math.floor(n/d);
const sum=a=>a.reduce((s,v)=>s+v,0);
const rel=(x,y)=>div(10000*Math.abs(x-y),Math.max(1,x,y));
const parents=[1,2,4,8];
export const names=['Category','Components','Commits','Components + commits','Language score',
 'Components + language','Commits + language','','Keywords','Components + keywords','Commits + keywords','','Language + keywords'];
const valid=(x)=>Array.isArray(x)&&x.length===13&&x.every(nat)&&x[0]<=3&&x[1]<43200&&
 x[2]<=10000&&x[3]<=x[2]&&x[4]<=x[3]&&x[5]<=47&&x[8]<=10000&&x.slice(6).every(v=>v<=65535);
function distance(x,r,mask){
 let d=0;
 if(mask&1)d+=rel(x[6],r[4]);
 if(mask&2)d+=rel(x[7],r[5]);
 if(mask&4)d+=Math.abs(x[8]-r[6]);
 if(mask&8)d+=div(sum([7,8,9,10].map(i=>rel(x[i+2],r[i]))),4);
 return d;
}
function eligible(pool,x){
 return pool.filter(r=>r[3]===x[0]&&(!r[2]||r[2]>x[1]));
}
function local(pool,x,mask){
 const bound=x[1]<21600?86400:108000;
 const ds=pool.map(r=>distance(x,r,mask));
 const cut=ds.length>5?ds.toSorted((a,b)=>a-b)[4]:Infinity;
 let n=0,y=0;
 pool.forEach((r,i)=>{if(ds[i]<=cut){n++;y+=Number(!!r[2]&&r[2]<=bound)}});
 const bad=x[3]>=5000?n-y:y;
 return [mask,n,y,bad,div((y+1)*10000,n+2),Number(n>=4&&4*bad>=n+3)];
}
export function fit(rows,split=rows[34]?.[0]){
 if(!nat(split)||!rows.length||rows.length>52)throw Error('History or split');
 for(const [i,r] of rows.entries()){
  if(r.length!==11||!r.every(nat)||r[0]>=r[1]||r[2]>r[1]-r[0]+1||(i&&r[0]<rows[i-1][0])||
   !valid([r[3],0,0,0,0,0,...r.slice(4)]))throw Error('Bad training row');
 }
 function choose(t){
  const items=[];
  for(const r of rows){
   if(r[2]&&r[2]<=t)continue;
   const x=[r[3],t,0,0,0,47,...r.slice(4)],pool=eligible(rows.filter(v=>v[1]<r[0]),x);
   if(pool.length<5)continue;
   const y=r[2]&&r[2]<=t+86400?10000:0;
   const loss=mask=>(local(pool,x,mask)[4]-y)**2;
   items.push({before:r[1]<split,after:r[0]>=split,loss,base:loss(0)});
  }
  const early=items.filter(v=>v.before),late=items.filter(v=>v.after);
  const order=(a,b)=>a[1]-b[1]||a[0]-b[0];
  const stage=parents.map(m=>[m,sum(early.map(v=>v.loss(m)))]).sort(order);
  const [a,b,c]=stage.map(r=>r[0]);
  const base=sum(late.map(v=>v.base));
  const trials=[...parents,a+b,a+c,b+c].map(m=>{
   const ls=late.map(v=>v.loss(m));
   return [m,sum(ls),Math.max(0,...ls.map((l,i)=>late[i].base-l))];
  }).sort(order);
  const active=trials.filter(([,loss,gain])=>late.length>=4&&loss+gain<base).slice(0,2);
  return [active.length,active[0]?.[0]??0,active[1]?.[0]??0,early.length,late.length,base,...stage.flat(),...trials.flat()];
 }
 return [choose(0),choose(21600),...rows];
}
export function predict(model,x){
 if(!valid(x))return [0];
 const [,t,p,q,floor,known,n]=x;
 const m=model[Number(t>=21600)],pool=eligible(model.slice(2),x);
 const team=[0,...m.slice(1,m[0]+1)].map(mask=>local(pool,x,mask));
 const votes=sum(team.map(v=>v[5])),avg=div(sum(team.map(v=>v[4])),team.length);
 const action=!known||!n||pool.length<4?2:2*votes>team.length?1:0;
 const next=action===1?Math.max(floor,Math.min(p,div(3*q+avg,4))):q;
 return [1,p,next,q,action,team.length,votes,pool.length,team[0][3],avg,...team.flat()];
}
