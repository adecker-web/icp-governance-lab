import base from '../guard39/training.json' with {type:'json'};
import extra from './extra.json' with {type:'json'};
const training=base.map((g,i)=>g.concat(extra[i]));
export const names=['SmolLM2','Word Bayes','Trigram Bayes','Word perceptron','Trigram perceptron','Word 3-NN','Trigram 3-NN'];
export const families=[0,1,1,2,2,3,3];
const dim=1024;
function hash(a){
 let h=17;
 for(const c of a)h=(h*131+c.charCodeAt(0))%dim;
 return h;
}
export function features(text,mode){
 if(typeof text!=='string'||!/^[ -~]{1,179}$/.test(text))throw Error('Unsupported review text');
 const t=text.toLowerCase();
 const xs=mode?Array.from({length:Math.max(0,t.length-2)},(_,i)=>t.slice(i,i+3)):t.match(/[a-z0-9]+/g)||[];
 return [...new Set(xs.map(hash))].sort((a,b)=>a-b);
}
const zeros=()=>new Array(dim+1).fill(0);
function train(mode){
 const samples=training[0].flatMap((_,j)=>training.map((g,k)=>({x:features(g[j],mode),y:1-k})));
 const counts=[zeros(),zeros()];
 for(const {x,y} of samples)for(const k of x)counts[y][k]++;
 const w=zeros();let bias=0;
 for(let i=0;i<dim;i++){
   const a=1+counts[1][i],b=1+counts[0][i];
   bias+=Math.log((162-a)/(162-b));
   w[i]=Math.round(1000*Math.log(a*(162-b)/(b*(162-a))));
 }
 w[dim]=Math.round(1000*bias);
 const v=zeros(),avg=zeros();
 for(let epoch=0;epoch<8;epoch++){
   for(let i=0;i<samples.length;i++){
     const {x,y}=samples[(i*37+epoch*13)%samples.length];
     const step=2*y-1;
     if(step*score(x,v)<=0){v[dim]+=step;for(const k of x)v[k]+=step}
     for(let j=0;j<=dim;j++)avg[j]+=v[j];
   }
 }
 return {bayes:w,linear:avg,samples};
}
function score(x,w){return x.reduce((s,k)=>s+w[k],w[dim])}
export const models=[train(0),train(1)];
export function vote(seat,text){
 if(!Number.isInteger(seat)||seat<1||seat>6)throw Error('Unknown text specialist');
 const mode=(seat-1)%2,{samples,bayes,linear}=models[mode],x=features(text,mode);
 if(seat<=4)return Number(score(x,seat<3?bayes:linear)>0);
 const seen=new Set(x);
 const top=samples.map(({x:t,y},i)=>({y,i,n:t.filter(j=>seen.has(j)).length,d:x.length+t.length}))
    .sort((a,b)=>b.n*a.d-a.n*b.d||a.i-b.i).slice(0,3);
 return Number(top.filter(r=>r.y).length>=2);
}
export function votes(text,lm){
 if(lm!==0&&lm!==1)throw Error('Unavailable decoder vote');
 return [lm,...Array.from({length:6},(_,k)=>vote(k+1,text))];
}
