// Pure inference, in basis points. The two clocks have independent parameters.
export const widths=[2,7,9,5,5,5,5,6,6,7,5,5,5,5,5,5,9,9,7,6,4,5,5,5,98];
export const docWidths=[3,5,5,5,5,5,5,5,...Array(16).fill(9)];
export const methods=['Gen 2 + feedback','Structured only','Before feedback','Without Gen 2','Pooled rate','Calendar','Recent activity','Open requests'];
export const states=[['No deployment','Deployment'],['Neither','GuestOS only','Membership only','Both']];
export const names=['Still quiet','First arrival','Pause','Continued','Quiet after activity','Restart'];
export const expTable=Array.from({length:321},(_,i)=>Math.round(1000000*Math.exp(-i/32)));
const sum=a=>a.reduce((x,y)=>x+y,0);
const span=sum(widths.slice(1,24));
export const cells=1+span+sum(docWidths);
export function valid(x){
 if(!Array.isArray(x)||x.length!==25||!widths.every((d,j)=>Number.isSafeInteger(x[j])&&x[j]>=0&&x[j]<d))return false;
 if(x[3]>x[4]||x[5]>x[6]||x[6]>x[13]||x[5]>x[21]||x[21]>x[13]||x[11]>x[4]||x[12]>x[4])return false;
 return x[0]?x[1]===5&&x[18]<6&&x[19]<5:x[18]===6&&x[19]===5&&x[24]!==0;
}
const band=(x,b)=>b.filter(v=>x>=v).length;
export function project({list,codes}){
 return [docWidths.map(()=>0),...list.map((d,i)=>{
  const bits=codes[i+1];if(!/^[01]{128}$/.test(bits))throw Error('Bad projection');
  const blocks=Array.from({length:16},(_,j)=>[...bits.slice(8*j,8*j+8)].filter((s,k)=>Number(s)!==k%2).length);
  return [d.kind,band(d.commits,[1,3,10,25]),band(d.components,[1,2,5,10]),
   ...d.counts.map(a=>band(a,[1,3,8,20])),band(d.characters,[1000,2000,4000,8000]),...blocks];
 })];
}
// kind 1 removes document/statistical features. Kind 3 retains them but strips the decoder.
export function keys(x,documents,kind){
 const ids=[0];let pos=1;
 for(let i=1;i<24;i++){
  if(i!==23||kind!==1)ids.push(pos+x[i]);
  pos+=widths[i];
 }
 if(kind===1||!x[24])return ids;
 const d=documents[x[24]];
 for(let j=0;j<(kind===3?8:24);j++){
  ids.push(pos+d[j]);pos+=docWidths[j];
 }
 return ids;
}
export function rateKeys(x){
 return [0,1+(x[0]?x[16]:x[1]*9+x[2]),64+(x[0]?x[18]:x[5]),70+x[11]];
}
const top=v=>v.indexOf(Math.max(...v));
export function normalized(weights){
 const d=sum(weights);
 const out=weights.map(a=>Math.floor(a*10000/d));
 out[top(weights)]+=10000-sum(out);return out;
}
export function read(head,ids,prior){
 const z=prior.map((_,k)=>ids.reduce((a,i)=>a+head[i][k],0));
 const max=Math.max(...z);
 return normalized(z.map((v,k)=>(prior[k]+2)*expTable[Math.min(320,Math.floor((max-v+8)/16))]));
}
export function raw(m,x){
 const g=x[0],counts=m.rates[g];
 const prior=counts[0],pool=normalized(prior.map(n=>n+2));
 const p=m.heads[g].map((h,j)=>read(h,keys(x,m.documents,j),prior));
 return [...p,pool,...rateKeys(x).slice(1).map(i=>normalized(counts[i].map((n,k)=>10000*n+12*pool[k])))];
}
export function forecast(m,row){
 if(row?.[0]===1)return [[3,1]];
 if(!Array.isArray(row)||row.length!==27||row[0]>2||!row.every(v=>Number.isSafeInteger(v)&&v>=0))return [[0,2]];
 if(row[0]===2)return [[4,2]];
 if(row[1]>120)return [[2,2]];
 const x=row.slice(2);if(!valid(x))return [[0,2]];
 const q=m.bounds[x[0]];
 const answers=raw(m,x).map((p,j)=>{
  const mask=p.reduce((s,v,k)=>s+(10000-v<=q[j][k]?1<<k:0),0);
  return [...p,mask||1<<top(p)];
 });
 const a=answers[0],mask=a.at(-1);
 const defer=(mask&(mask-1))!==0||Math.max(...a.slice(0,-1))<6000||!(mask&(1<<top(a.slice(0,-1))));
 return [[defer?5:1,2],...answers];
}
export const query=x=>[0,0,...x];
export function serial(tag,m,forward){
 const lines=rows=>rows.map(a=>a.join(',')+'\n').join('');
 return 'SSGI87 '+tag+'\n'+lines(m.documents)+lines(m.rates.flat())+
  lines(m.heads.flat(2).map(a=>a.map(v=>v+1000000)))+lines(m.bounds.flat())+
  lines(forward.flatMap(r=>forecast(m,query(r[2]))));
}
