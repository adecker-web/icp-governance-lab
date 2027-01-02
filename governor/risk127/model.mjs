import {decide} from './gate.mjs';
export {decide};
const count=(rows,fn)=>rows.filter(fn).length;
export function budget(rows,k){
 const all=rows.flatMap(t=>[0,1].map(j=>[t[7+2*k+j],t[5+j],j]));
 all.sort((a,b)=>b[0]-a[0]||a[1]-b[1]);
 return all.slice(0,Math.floor(all.length/4));
}
function summary(rows,k){
 const j=7+2*k,w=count(rows,t=>t[j]<t[j+1]),l=count(rows,t=>t[j]>t[j+1]);
 const kept=budget(rows,k),hits=count(kept,t=>t[2]===1);
 return [rows.length,w,l,rows.length-w-l,hits,kept.length-hits];
}
export function groups(rows,base,model){
 const delta=new Map();
 for(const t of rows){
  const win=k=>Math.sign(t[8+2*k]-t[7+2*k]);
  delta.set(t[3],(delta.get(t[3])??0)+win(model)-win(base));
 }
 const a=[...delta.values()];
 return [count(a,x=>x>0),count(a,x=>x<0),count(a,x=>!x)];
}
export function evaluate({evidenceRows:files,tests,paths,extra,context}){
 const cases=tests.map(t=>[...t,...decide(...t.slice(3))]);
 const forecasts=paths.map(t=>[...t,...[5,7].map(i=>Math.floor(10000*(1+t[i])/(2+t[i+1])))]);
 const risk=[paths.length,count(paths,t=>t[4]===1),...[9,10].map(i=>forecasts.reduce((z,t)=>z+(t[i]-10000*t[4])**2,0))];
 const safety=i=>[count(cases,t=>t[2]===0&&t[i]===1),count(cases,t=>t[2]===1&&t[i]!==1),
  count(cases,t=>t[i]===1),count(cases,t=>t[i]===0),count(cases,t=>t[i]===-1)];
 const scores=[files,extra].flatMap(rows=>[0,1,2,3].map(k=>summary(rows,k)));
 return {summary:[...scores,risk,[cases.length,count(cases,t=>t[2]===1)],safety(7),safety(8),context],
  files,tests:cases,paths:forecasts,extra};
}
export function serial(seal,r){
 return 'SSGI127 '+seal+'\n'+[...r.summary,...r.files,...r.tests,...r.paths,...r.extra].map(v=>v.join(',')).join('\n')+'\n';
}
