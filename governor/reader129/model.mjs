import {budget} from '../risk127/model.mjs';
export {decide} from '../risk127/gate.mjs';
export {budget};
export const labels=['Word overlap','Trained text matcher','Text + language model','Previous reader'];
export const order=[3,4,4];
export const sum=(xs,f)=>xs.reduce((s,t)=>s+f(t),0);
const count=(xs,f)=>xs.filter(f).length;
export function compare(rows,k){
 const j=7+2*k,up=count(rows,r=>r[j+1]>r[j]),down=count(rows,r=>r[j+1]<r[j]);
 const queue=budget(rows,k),cut=queue.at(-1)[0],hit=count(queue,r=>r[2]===1);
 const above=count(rows,r=>r[j+1]>cut),open=count(queue,r=>r[0]===cut);
 const lo=above+Math.max(0,open-count(rows,r=>r[j]===cut));
 const hi=above+Math.min(open,count(rows,r=>r[j+1]===cut));
 return [rows.length,up,down,rows.length-up-down,hit,queue.length-hit,lo,hi];
}
export function verdict(ranks,retrieval){
 const margin=t=>t[1]-t[2],m=ranks[2];
 const external=[0,1].every(k=>m[6]>ranks[k][7]&&margin(m)>=margin(ranks[k])&&retrieval[2][0]>=retrieval[k][0]);
 const regression=[3,7].every(i=>ranks[i+2][4]>ranks[i+3][4]&&ranks[i+2][4]>=ranks[i][4]);
 return [Number(external),Number(regression)];
}
export function evaluate({evidenceRows:files,tests,extra,paths:sample,context}){
 const ranks=[files,tests,extra].flatMap((rows,s)=>Array.from({length:order[s]},(_,k)=>compare(rows,k)));
 const retrieval=[0,1,2].map(k=>[count(files,t=>t[14+k]===1),sum(files,t=>Math.floor(1000000/t[14+k]))]);
 const paths=sample.map(t=>[...t,...[7,9,11].map(j=>Math.floor(10000*(1+t[j])/(2+t[j+1])))]);
 const losses=[paths.length,sum(paths,t=>t[5]),...[14,15,16].map(i=>sum(paths,t=>(t[i]-10000*t[5])**2))];
 return {summary:[...ranks,...retrieval,losses,verdict(ranks,retrieval),context],files,tests,paths,extra};
}
export function serial(seal,r){
 return 'SSGI129 '+seal+'\n'+[...r.summary,...r.files,...r.tests,...r.paths,...r.extra].map(v=>v.join(',')).join('\n')+'\n';
}
