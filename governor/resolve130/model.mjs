import {count,selected} from './queue.mjs';
export {decide} from '../risk127/gate.mjs';
const n=(rows,f)=>rows.filter(f).length;
const sum=(rows,f)=>rows.reduce((s,t)=>s+f(t),0);
const methods=[0,1,2,3,4];
function panel(rows,k){
 const all=rows.flatMap(t=>t.slice(4,6));
 const votes=[0,1,2,3].map(j=>n(all,m=>count(m)===j));
 const common=n(rows,t=>count(t[5])===3);
 const left=n(rows,t=>[1,2].includes(count(t[5])));
 const hits=methods.map(j=>sum(rows,t=>selected(t[5],j)));
 const gains=methods.slice(0,4).flatMap(j=>[n(rows,t=>selected(t[5],4)&&!selected(t[5],j)),
  n(rows,t=>!selected(t[5],4)&&selected(t[5],j))]);
 return [rows.length,k,...votes,common,left,common+Math.min(k-votes[3],left),...hits,...gains];
}
function robust(rows){
 const delta=t=>t[7]-Math.max(...t.slice(3,7));
 return [...methods.map(j=>sum(rows,t=>t[3+j])),Math.min(...rows.map(delta)),Math.max(...rows.map(delta)),
  n(rows,t=>delta(t)>0),n(rows,t=>delta(t)===0),n(rows,t=>delta(t)<0),
  Math.min(...rows.map(t=>t[7])),Math.max(...rows.map(t=>t[7]))];
}
export function verdict(panels,ties,rare){
 const fresh=panels[0];
 return [Number(fresh[13]>Math.max(...fresh.slice(9,13))),Number(ties[5]>=0),
  Number(rare[4]>=Math.max(...rare.slice(0,4))),
  Number(panels.slice(2).every(t=>t[13]>=Math.max(...t.slice(9,12))))];
}
export function evaluate({evidenceRows:files,extra,tests,paths,context}){
 const panels=[0,1,2,3].map(k=>panel((k?extra:files).filter(t=>t[0]===k),context[4*k]));
 const areas=[1,2,3,4,5,6].map(k=>{
  const subset=files.filter(t=>t[3]===k);
  return [k,subset.length,...methods.map(j=>sum(subset,t=>selected(t[5],j))),
   ...methods.map(j=>sum(subset,t=>selected(t[4],j)))];
 });
 const ties=robust(tests),rare=robust(paths);
 return {summary:[...panels,ties,rare,verdict(panels,ties,rare),...areas,context],files,tests,paths,extra};
}
export function serial(seal,r){
 return 'SSGI130 '+seal+'\n'+[...r.summary,...r.files,...r.tests,...r.paths,...r.extra].map(v=>v.join(',')).join('\n')+'\n';
}
