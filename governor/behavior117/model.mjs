// Exact whole-ICP inputs from Phase 24. All five response assumptions are basis points.
// Positive margin means less supply after ending new rewards with earned maturity preserved.
const guard=(x,s)=>{if(!x)throw Error(s)};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const bp=10000n,unit=bp*bp;
const whole=x=>Number(x<0n?-((-x+unit/2n)/unit):(x+unit/2n)/unit);
export const sign=x=>x>0?1:x<0?-1:0;
export function checkControls(a){
 guard(Array.isArray(a)&&a.length===6&&a.every(nat)&&a[0]<8&&a.slice(1).every((v,i)=>v<=(i===2?20000:10000)),'Expected case and five bounded responses');
}
export function simulate(paths,a){
 checkControls(a);
 const [k,early,share,premium,lost,offered]=a.map(BigInt);
 guard(paths.length===8&&paths[k].length===20,'Wrong economic panel');
 return paths[k].map(row=>{
  guard(row.length===6&&row.every(nat)&&row[2]>0,'Malformed path');
  const [keep,end,maturity,nodes,burn,locked]=row.map(BigInt);
  const base=(keep-end)*unit;
  const redeemed=maturity*early*bp;
  const cost=nodes*share*premium;
  const forgone=burn*lost*bp;
  const remaining=base-cost-forgone;
  const net=remaining-redeemed;
  // Largest integer bp with strictly lower total supply. A tie does not qualify.
  const limit=remaining<=0n?-1:Math.min(10000,Number((remaining-1n)/(maturity*bp)));
  // An offer of previously locked principal is a potential transfer only.
  return [whole(base),whole(redeemed),whole(cost),whole(forgone),whole(net),sign(net),limit,whole(locked*offered*bp)];
 });
}
export function sustained(path){
 const last=path.findLastIndex(r=>r[5]<=0);
 return last===path.length-1?0:last+2;
}
export function sweep(paths,a){
 checkControls(a);
 const all=paths.map((_,i)=>simulate(paths,[i,...a.slice(1)]));
 return all[0].map((_,j)=>{
  const col=all.map(p=>p[j]);
  return [col.filter(r=>r[5]>0).length,Math.min(...col.map(r=>r[4])),Math.max(...col.map(r=>r[4])),Math.min(...col.map(r=>r[6]))];
 });
}
const rate=(n,d)=>Number(BigInt(n)*10000n/BigInt(d));
const rounded=(n,d)=>Number((BigInt(n)*10000n+BigInt(d)/2n)/BigInt(d));
export function compare(stats){
 guard(stats.length===3&&stats.every(s=>s.length===6),'Missing provider windows');
 return stats.map((group,g)=>group.map((r,j)=>{
  const [count,len,active,missing,every,unknown,base,adjusted,covered,fill]=r;
  guard(r.length===10&&r.every(nat)&&count===group[1][0]&&len===[28,28,14,28,90,150][j],'Malformed group');
  guard(count>0&&active+missing<=count*len&&every+unknown<=count&&every*len<=active&&unknown<=missing&&base>=adjusted&&base>0,'Inconsistent coverage');
  guard(covered<=count*len-missing&&(j>=2||(!covered&&active===count*len))&&(g!==2||!covered)&&(!fill||missing),'Incorrect exposure');
  const ref=group[1][6]*len;
  // Indices compare aggregate base XDR per day against the group's preceding 28 days.
  // Report a separate sensitivity that fills gaps at each provider's own earlier rate.
  return [count,every,every+unknown,active,missing,rounded(28*base,ref),rounded(28*base+fill,ref),
   rate(adjusted,base),Math.min(10000,rate(adjusted+covered,base)),covered];
 }));
}
export function holderStats(h){
 const {rows,missing}=h,t=new Map();
 guard(rows.length+missing.length===366,'Incomplete calendar');
 for(const [i,row] of rows.entries()){
  const [time,locked,dissolved,staked]=row;
  guard(row.length===6&&row.every(nat)&&Math.abs(locked+dissolved-staked)<=1,'Inconsistent stocks');
  guard(time%86400===0&&(!i||time>rows[i-1][0]),'Bad date');
  t.set(time,row);
 }
 for(const [time] of missing){guard(!t.has(time),'Duplicate gap');t.set(time,null)}
 for(let d=0;d<366;d++)guard(t.has(1767225600+86400*d),'Date omitted');
 const first=rows[0],last=rows.at(-1);
 guard(first[0]===1767225600&&last[0]===1798761600,'No endpoints');
 return [1,2,3,4,5].map(j=>{
  const changes=[];
  for(const row of rows){
   const earlier=t.get(row[0]-30*86400);
   if(earlier)changes.push(row[j]-earlier[j]);
  }
  return [first[j],last[j],last[j]-first[j],Math.min(...changes),Math.max(...changes),changes.length];
 });
}
export const presets=[[0,0,0,0,0,0],[0,1000,500,5000,1000,2500],[0,2500,1500,10000,3000,5000]];
export function analyze(paths,panel,history){
 const groups=compare(panel.stats),holders=holderStats(history);
 const runs=presets.map(a=>({settings:a,curve:simulate(paths,a),envelope:sweep(paths,a)}));
 return {groups,holders,runs};
}
export const matrix=out=>[...out.groups.flat(),...out.holders,...out.runs.flatMap(v=>[...v.curve,...v.envelope])];
