// Each of the 48 cells stores cumulative counts [next day, deadline, at risk].
const valid=(x,b)=>Array.isArray(x)&&x.length===b.length&&b.every((m,i)=>Number.isSafeInteger(x[i])&&x[i]>=0&&x[i]<=m);
const slot=(cue,peer,j)=>12*cue+6*peer+j;
export function fit(rows){
 if(!rows.length||rows.length>52)throw Error('Invalid history size');
 const table=Array.from({length:48},()=>[0,0,0]);
 for(const row of rows){
  if(!valid(row,[3,1,3,3,3,3,3,3]))throw Error('Bad history');
  const [cue,peer,...states]=row;
  for(const [j,s] of states.entries()){
   if(!j?s===3:s<states[j-1]||(!states[j-1]&&s))throw Error('Inconsistent timeline');
   if(s===3)continue;
   const v=table[slot(cue,peer,j)];
   v[0]+=Number(s===2);v[1]+=Number(s>0);v[2]++;
  }
 }
 return table;
}
export function predict(table,x){
 if(!valid(x,[3,1,5,10000,10000,47,47]))return [0];
 const [cue,peer,j,p,q,a,b]=x;
 if(q>p||a+b>47||((a||b)&&(cue!==0||!peer)))return [0];
 const [soon,by,n]=table[slot(cue,peer,j)];
 const mix=(v,k)=>Math.floor((8*v+10000*k)/(8+n));
 const adjust=v=>Math.floor(v*(b+8)/(a+b+8));
 const P=mix(p,by),Q=mix(q,soon),deadline=adjust(P),next=adjust(Q);
 return [1,deadline,next,deadline-next,10000-deadline,P,Q,adjust(p),adjust(q),soon,by,n];
}
