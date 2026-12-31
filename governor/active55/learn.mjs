// No arithmetic key or synthetic authority here. One constant initial vote
// from each control and three from the frozen paired reader.
import {laws} from './planner.mjs';
export function tokens(text){
 const padded='  '+text+'  ',terms=new Set();
 for(const w of text.split(' '))for(let i=0;i<4;i++)terms.add(i+w);
 for(let i=0;i<=padded.length-3;i++)terms.add(':'+padded.slice(i,i+3));
 return terms;
}
export function kernel(a,b){
 let shared=0;
 for(const t of a)shared+=+b.has(t);
 return Math.floor(4000*shared*shared/((a.size+b.size)**2));
}
export function matrix(calls){
 const phrases=Object.keys(calls).sort(),dict=phrases.map(tokens);
 const votes=phrases.map(s=>calls[s]);
 if(phrases.length!==72||votes.some(v=>v.length!==4||!v.every(m=>laws.includes(m))))throw Error('Bad training inputs');
 const K=dict.map(a=>dict.map(b=>kernel(a,b)));
 return {phrases,votes,K,dict};
}
export function blank(){
 return {weights:Array.from({length:72},()=>Array(6).fill(0)),index:[],labels:[],costs:[]};
}
function score(model,v,k){
 const s=laws.map(m=>1000*(+(v[0]===m)+ +(v[1]===m)+ +(v[2]===m)+3*(v[3]===m)));
 for(const i of model.index)for(let j=0;j<6;j++)s[j]+=k[i]*model.weights[i][j];
 return s;
}
function best(s,exclude=0){
 let m=0;
 for(const x of laws)if(x!==exclude&&(!m||s[x-1]>s[m-1]))m=x;
 return m;
}
export function predict(model,v,k){
 const s=score(model,v,k),m=best(s),gap=s[m-1]-s[best(s,m)-1];
 const prior=laws.map(y=>1+v.filter(x=>x===y).length+4*(y===m));
 return {m,gap,prior};
}
export function lookup(model,pool,s,v){
 const tok=tokens(s);
 return predict(model,v,pool.dict.map(t=>kernel(t,tok)));
}
export function choose(model,pool){
 let rank=-1,chosen;
 for(let i=0;i<pool.phrases.length;i++){
  if(model.index.includes(i))continue;
  const p=predict(model,pool.votes[i],pool.K[i]);
  const close=Math.max(0,...model.index.map(j=>pool.K[i][j]));
  const priority=(9000-Math.min(8000,p.gap))*(2000-close);
  if(priority>rank){rank=priority;chosen={i,...p};}
 }
 return chosen;
}
export function update(model,pool,i,label,cost){
 if(model.index.includes(i)||!laws.includes(label)||!Number.isInteger(cost)||cost<1||cost>6)throw Error('Missing or repeated evidence');
 model.index.push(i);model.labels.push(label);model.costs.push(cost);
 // Integer multiclass passive-aggressive updates. Unit self-similarity = 1000.
 // Three passes retain feedback from prior rounds.
 for(let epoch=0;epoch<3;epoch++)for(let r=0;r<model.index.length;r++){
  const k=model.index[r],y=model.labels[r],s=score(model,pool.votes[k],pool.K[k]),z=best(s,y);
  const delta=Math.ceil((8000-s[y-1]+s[z-1])/2000);
  if(delta>0){model.weights[k][y-1]+=delta;model.weights[k][z-1]-=delta;}
 }
}
export function decode(bytes){
 if(bytes.length!==2016)throw Error('Wrong model length');
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const row=(start,n)=>Array.from({length:n},(_,i)=>d.getInt32((start+i)*4,true));
 return {weights:Array.from({length:72},(_,i)=>row(6*i,6)),index:row(432,24),labels:row(456,24),costs:row(480,24)};
}
