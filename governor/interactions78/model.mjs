// Hierarchical frequency estimates. Subgroups fall back to the parent with eight prior observations.
export const methods=['lab','noPending','noGen2','empirical','hard','phase77','requested','unchanged'];
export function valid(x){
 return Array.isArray(x)&&x.length===3&&x.every(n=>Number.isSafeInteger(n)&&n>=0)&&x[0]<4&&x[1]<16&&x[2]<2;
}
export const cells=([k,g,p])=>[k,4+k*16+g,68+k*2+p,76+k*32+g*2+p];
export function fit(rows){
 const m=Array(408).fill(0);
 for(const [k,g,p,y] of rows){
  if(!valid([k,g,p])||(y!==1&&y!==0))throw Error('Invalid training vector');
  for(const j of cells([k,g,p])){m[2*j]++;m[2*j+1]+=y}
 }
 return m;
}
export function forecast(m,x){
 if(!valid(x))return [];
 const [k,g,p,both]=cells(x);
 const rate=(idx,prior,weight)=>Math.floor((10000*m[2*idx+1]+weight*prior)/(m[2*idx]+weight));
 const hard=k===1||k===3?10000:0,empirical=m[2*k]?rate(k,0,0):hard;
 const base=rate(k,5000,2);
 const refine=(child,parent,prior)=>m[2*child]===m[2*parent]?prior:rate(child,prior,8);
 const noPending=refine(g,k,base),noGen2=refine(p,k,base),lab=refine(both,g,noPending);
 return [lab,noPending,noGen2,empirical,hard];
}
export const serialize=(tag,m)=>'SSGI78 '+tag+'\n'+m.join(',')+'\n';
