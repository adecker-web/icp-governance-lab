// Both learners use only public, disjoint operation phrases. No evaluation labels.
import lessons from './lessons.json' with {type:'json'};
import {generate} from '../stateful/plan.mjs';
const words=s=>s.replace(/[^a-zA-Z]+/g,' ').toLowerCase().split(' ').filter(t=>t.length>=3);
const grams=t=>Array.from({length:t.length-2},(_,i)=>t.slice(i,i+3));
export function fit(role){
 if(!Object.hasOwn(lessons,role))throw Error('Unknown training set');
 return lessons[role].map(examples=>{
   const documents=examples.map(e=>[...new Set(words(e))]);
   if(role==='lexical')return documents.flat().filter(t=>!['the','and','for'].includes(t));
   return documents.map(d=>[...new Set(d.flatMap(grams))]);
 });
}
const left=fit('lexical'),right=fit('trigram');
function affinity(data,tokens){
 if(typeof data[0]==='string')return data.reduce((s,t)=>s+Number(tokens.includes(t)),0);
 const features=new Set(tokens.flatMap(grams));
 return Math.max(...data.map(d=>Math.floor(200*d.filter(t=>features.has(t)).length/(features.size+d.length))));
}
const pairs=[[0,1],[0,2],[1,0],[1,2],[2,0],[2,1]];
function rank(data,s,base){
 if(!s||Array.from(s).length>360)throw Error('Invalid plan text');
 const w=words(s),i=w.findIndex(t=>['before','then','after','once','following','next'].includes(t));
 let u=i<0?[]:w.slice(0,i),v=i<0?w:w.slice(i+1);
 if(['after','once','following'].includes(w[i]))[u,v]=[v,u];
 const a=data.slice(base,base+3).map(d=>affinity(d,u)),b=data.slice(base,base+3).map(d=>affinity(d,v));
 const scores=pairs.map(([j,k])=>4*(a[j]+b[k])+a[k]+b[j]);
 return pairs.map((_,j)=>j).sort((j,k)=>scores[k]-scores[j]||(data===left?j-k:k-j));
}
export function propose(x,role){
 const d=role==='lexical'?left:role==='trigram'?right:null;
 if(!d)throw Error('Unknown governor');
 return [...rank(d,x.prompt,0),...rank(d,x.second,3)];
}
function valid(a){
 return a?.length===12&&[0,6].every(i=>[...a.slice(i,i+6)].sort().join()==='0,1,2,3,4,5');
}
export function review(own,peer){
 if(!valid(own)||!valid(peer))throw Error('Bad draft');
 const p=own.slice(0,6),q=own.slice(6);
 return [1+p.indexOf(peer[0]),1+q.indexOf(peer[6]),p.find(t=>t!==own[0]&&t!==peer[0])];
}
export function deliberation(x){
 const word=propose(x,'lexical'),gram=propose(x,'trigram');
 return {word,gram,byWord:review(word,gram),byGram:review(gram,word)};
}
export function resolve(x,v=deliberation(x)){
 const {word:a,gram:b,byWord:l,byGram:r}=v;
 if(review(a,b).join()!==l.join()||review(b,a).join()!==r.join())throw Error('Invalid review');
 const shape=x.context.startsWith('Workload: small.')?0:x.context.startsWith('Workload: large.')?2:1;
 let p=a[0],q=b[0],revised='';
 if(p===q){
   const cost=k=>a.indexOf(k)+b.indexOf(k);
   const alt=cost(l[2])<=cost(r[2])?l[2]:r[2];
   if(r[1]<=l[1]){q=alt;revised='Trigram'}else{p=alt;revised='Lexical'}
 }
 const pair=(p,s,q,t)=>({code:[16,p,s,q,t,shape],shape,adaptive:generate(p,s,shape).adaptive,control:generate(q,t,shape).adaptive});
 return {...pair(p,a[6],q,b[6]),revised,
   draft:pair(a[0],a[6],b[0],b[6]),fixed:pair(3,0,0,0)};
}
