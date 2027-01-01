// Two projections for subject and predicate, followed by a multiplicative
// hidden layer. Signed integer updates give the same result in Motoko.
export const literals=['A','B','C','¬A','¬B','¬C'];
export const masks=[170,204,240,85,51,15];
export function need(ok){if(!ok)throw Error('Malformed research example')}
export function inferTerm(replies){
 if(!Array.isArray(replies)||replies.length!==8||![...replies].every(v=>v===0||v===1))return 6;
 const m=replies.reduce((s,b,i)=>s+(b<<i),0);
 const h=masks.indexOf(m);return h===-1?6:h;
}
function input(x){
 need(Array.isArray(x)&&x.length===10&&[...x].every((v,i)=>Number.isInteger(v)&&v>=0&&v<(i===0?18:i===1?12:2)));
}
const clip=v=>Math.max(-24,Math.min(24,v));
const delta=v=>Math.sign(v)*(1+Math.trunc(Math.abs(v)/4));
const keys=[0,1,2,3];
function signal(w,x){
 const [n,p]=x;
 function dot(base){let sum=0;for(let i=0;i<8;i++)sum+=w[base+i]*x[i+2];return Math.trunc(sum/4)}
 const scores=[0,1,2].map(j=>w[3*n+j]+dot(54+j*8));
 const a=keys.map(k=>clip(w[78+4*n+k]+dot(198+k*8)));
 const b=keys.map(k=>w[150+4*p+k]);
 const polarity=a.reduce((z,v,k)=>z+v*b[k],0);
 const best=scores.indexOf(Math.max(...scores));
 return {scores,a,b,polarity,best,pred:best+(polarity<0?3:0)};
}
export function predict(w,x){
 input(x);need(w.length===230);
 return signal(w,x).pred;
}
export const blank=x=>[x[0],x[1],0,0,0,0,0,0,0,0];
export function fit(data,ablate=false){
 const labels=data.rows.map(r=>inferTerm(r.replies));
 need(labels.length===108&&labels.every(h=>h<6)&&data.x.length===108);
 const points=data.x.map(x=>{input(x);return ablate?blank(x):x});
 let seed=7369;
 const w=Array.from({length:230},(_,i)=>{
  seed=(seed*48271)%2147483647;
  return i>=78&&i<198?seed%9-4:0;
 });
 const history=[];
 for(let epoch=0;epoch<10;epoch++){
  let errors=0;
  for(let k=0;k<108;k++){
   const i=(k*61+epoch*13)%108,x=points[i],[n,p]=x;
   const {scores,a,b,polarity,pred}=signal(w,x);
   const h=labels[i],axis=h%3,sign=h>=3?-1:1;
   errors+=+(pred!==h);
   let rival=(axis+1)%3,other=(axis+2)%3;
   if(scores[other]>scores[rival])rival=other;
   if(scores[axis]-scores[rival]<6){
    w[3*n+axis]+=3;w[3*n+rival]-=3;
    for(let l=0;l<8;l++){
     w[54+axis*8+l]+=x[l+2];w[54+rival*8+l]-=x[l+2];
    }
   }
   if(sign*polarity<48)for(const j of keys){
    const u=78+n*4+j,v=150+p*4+j;
    w[u]=clip(w[u]+sign*delta(b[j]));
    w[v]=clip(w[v]+sign*delta(a[j]));
    for(let l=0;l<8;l++){
     const q=198+j*8+l;
     w[q]=clip(w[q]+sign*Math.sign(b[j])*x[l+2]);
    }
   }
  }
  history.push({errors,correct:points.filter((x,i)=>predict(w,x)===labels[i]).length,w:w.slice()});
 }
 return history;
}
export function serialize(tag,history){
 return ['SSGI73 '+tag,...history.map(e=>e.w.join(','))].join('\n')+'\n';
}
