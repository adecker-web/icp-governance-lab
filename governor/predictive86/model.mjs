// Index 0 is the clock-specific prior. All other experts condition on action.
export const widths=[3,6,7,5,5,8,5,5,5,5,5,5,5,25,25,25,16,21];
export const names=['Pooled rate','Action','Size and recent activity','Weekday','Upgrade age',
 'Membership age','Recent upgrades','Recent membership edits','Release share','Daily upgrades',
 'Weekly upgrades','Subnets updated','Release adoption','Peer membership edits','Share × daily upgrades',
 'Age × subnets updated','Age × peer edits','Last edit × size','Gen 2 title'];
export const methods=['Tuned ensemble','History without text','Size and activity','Action rate','Pooled rate','Gen 2 titles','Gen 2 readout','Readout without text'];
export const states=['Neither','GuestOS only','Membership only','Both'];
export const steps=16;
const zero=n=>Array(n).fill(0);
export const clock=x=>Number(x[0]===2);
export function valid(x){
 return Array.isArray(x)&&x.length===widths.length&&widths.every((v,i)=>Number.isSafeInteger(x[i])&&x[i]>=0&&x[i]<v)
  &&x[13]===5*x[7]+x[8]&&x[14]===5*x[3]+x[10]&&x[15]===5*x[4]+x[12]
  &&x[16]%4!==3&&(x[0]===2||Math.floor(x[16]/4)===1+x[0]);
}
export function indices(x){
 const out=[clock(x),2+x[0]];
 for(let i=1,base=5;i<widths.length;i++){
  out.push(base+x[0]*widths[i]+x[i]);base+=3*widths[i];
 }
 return out;
}
export const cells=5+3*widths.slice(1).reduce((a,b)=>a+b);
const textStart=cells-3*widths.at(-1);
export function train(rows,bits){
 const counts=Array.from({length:cells},()=>zero(4));
 for(const row of rows){
  const x=row.slice(0,-1),y=row.at(-1);
  if(!valid(x)||!Number.isInteger(y)||y<0||y>=4)throw Error('Bad training row');
  for(const k of indices(x))counts[k][y]++;
 }
 if(bits.length!==21||!bits.every(s=>/^[01]{128}$/.test(s)))throw Error('Bad representation');
 return counts.map((c,i)=>{
  if(i<textStart)return c;
  const p=(i-textStart)%21,v=zero(4);
  for(let j=0;j<21;j++){
   const weight=Math.max(0,[...bits[p]].filter((b,k)=>b===bits[j][k]).length-96);
   for(let z=0;z<4;z++)v[z]+=weight*counts[i-p+j][z];
  }
  return v;
 });
}
// Integer basis points. Give rounding residue to the largest component.
function divide(v,d){
 const a=v.map(n=>Math.floor(n/d));
 a[v.indexOf(Math.max(...v))]+=10000-a.reduce((x,y)=>x+y,0);
 return a;
}
export function experts(counts,x){
 let parent=[2500,2500,2500,2500];
 return indices(x).map((idx,j)=>{
  const c=counts[idx],n=c.reduce((a,b)=>a+b),weight=j<2?4:j===18?384:12;
  const p=divide(c.map((a,k)=>10000*a+weight*parent[k]),n+weight);
  if(j<2)parent=p;
  return p;
 });
}
export function blend(a,weights){
 if(weights.reduce((s,x)=>s+x,0)!==steps)throw Error('Bad mixture');
 return divide([0,1,2,3].map(k=>a.reduce((s,row,j)=>s+row[k]*weights[j],0)),steps);
}
export function distributions(model,x){
 const e=experts(model.counts,x),w=model.weights[clock(x)];
 return [blend(e,w[0]),blend(e,w[1]),e[2],e[1],e[0],e[18],...model.heads.map(h=>estimate(h,x))];
}
export function conformal(model,rows,group){
 const selected=rows.filter(r=>clock(r)===group);
 if(!selected.length)throw Error('Missing calibration examples');
 const scores=selected.map(r=>distributions(model,r.slice(0,-1)).map(p=>10000-p[r.at(-1)]));
 const rank=Math.ceil(9*(scores.length+1)/10);
 return methods.map((_,i)=>scores.map(s=>s[i]).sort((a,b)=>a-b)[rank-1]??10000);
}
export function forecast(model,row){
 if(row?.[0]===1)return [[3,1]];
 if(!Array.isArray(row)||row.length!==20||!row.every(n=>Number.isSafeInteger(n)&&n>=0)||row[0]>2)return [[0,2]];
 if(row[0]===2)return [[4,2]];
 if(row[1]>120)return [[2,2]];
 const x=row.slice(2);
 if(!valid(x))return [[0,2]];
 const q=model.thresholds[clock(x)];
 return [[1,2],...distributions(model,x).map((p,i)=>{
  const floor=Math.min(Math.max(...p),10000-q[i]);
  return [...p,p.reduce((mask,n,j)=>n>=floor?mask+2**j:mask,0)];
 })];
}
export function serial(tag,m,forward){
 const lines=[...m.counts,...m.heads.flat().map(v=>v.map(n=>n+1000000)),...m.weights.flat(),...m.thresholds,...forward.flatMap(row=>forecast(m,[0,0,...row[5]]))];
 return 'SSGI86 '+tag+'\n'+lines.map(r=>r.join(',')).join('\n')+'\n';
}

// One pass of integer least mean squares on active history indicators
// and a linear kernel over centered Gen 2 bits. The two clocks never mix.
function raw(head,keys){
 const s=[2500,2500,2500,2500];
 for(const i of keys)for(let k=0;k<4;k++)s[k]+=head[i][k];
 return s;
}
export function readout(rows,bits,language){
 const head=Array.from({length:cells},()=>zero(4));
 const dot=bits.map(a=>bits.map(b=>[...a].reduce((s,x,i)=>s+(x===b[i]?1:-1),0)));
 for(const row of rows){
  const keys=indices(row),p=raw(head,keys),target=row.at(-1);
  const last=keys.pop(),title=row[17];
  for(let k=0;k<4;k++){
   const residual=(k===target?10000:0)-p[k];
   for(const i of keys)head[i][k]+=Math.trunc(residual/256);
   if(language)for(let j=0;j<21;j++)head[last-title+j][k]+=Math.trunc(residual*dot[title][j]/8192);
  }
 }
 return head;
}
function estimate(head,x){
 const v=raw(head,indices(x)).map(n=>Math.max(1,n));
 return divide(v.map(n=>n*10000),v.reduce((a,b)=>a+b));
}
