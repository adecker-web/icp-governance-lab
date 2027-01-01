export const units=16,passes=18;
const clamp=n=>Math.max(-24,Math.min(24,n));
const range=n=>Array.from({length:n},(_,j)=>j);
const hidden=range(units);
export function shape(t){return [t.vocab.length+9,t.labels.length]}
export function input(line,width,plain){
 return plain?[...line.lexical,width-1]:line.x;
}
function project(w,x){
 return hidden.map(j=>{
  let a=0;for(const i of x)a+=w[i*units+j];
  return Math.max(-64,Math.min(64,a<0?Math.floor(a/3):a));
 });
}
function scores(w,a,width,count){
 return range(count).map(k=>a.reduce((s,v,j)=>s+v*w[(width+k)*units+j],0));
}
export function predict(w,x,[width,count]){
 const z=scores(w,project(w,x),width,count);return z.indexOf(Math.max(...z));
}
// Sparse binary word inputs, eight frozen decoder features, clipped leaky ReLUs and
// multiclass margin updates. All operations are small, exactly representable integers.
export function fit(t,plain=false){
 const [width,count]=shape(t);
 const w=range(units*(width+count)).map(i=>((i*97+37)*(i*31+83)%1009)%3-1);
 const epochs=[];
 const lessons=t.lessons.map(([i,y])=>[input(t.lines[i],width,plain),y]);
 for(let round=0;round<passes;round++){
  let misses=0,updates=0;
  for(let b=0;b<lessons.length;b++){
   const [x,y]=lessons[(b+round*13)%lessons.length];
   const a=project(w,x),z=scores(w,a,width,count);
   if(z.indexOf(Math.max(...z))!==y)misses++;
   let other=y===0?1:0;
   for(let k=0;k<count;k++)if(k!==y&&z[k]>z[other])other=k;
   if(z[y]>z[other]+16)continue;
   updates++;
   for(const j of hidden){
    const p=(width+y)*units+j,q=(width+other)*units+j;
    const delta=Math.sign(w[p]-w[q]);
    if(Math.abs(a[j])<64)for(const i of x)w[i*units+j]=clamp(w[i*units+j]+delta);
    const step=Math.sign(a[j]);
    w[p]=clamp(w[p]+step);w[q]=clamp(w[q]-step);
   }
  }
  epochs.push([misses,updates]);
 }
 return {epochs,w};
}
export function serialize(tag,{epochs,w}){
 return ['SSGI74 '+tag,...epochs.map(x=>x.join(',')),w.join(',')].join('\n')+'\n';
}
