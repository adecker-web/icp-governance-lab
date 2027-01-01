// A structured linear readout over nonlinear title-pair features from the frozen decoder and lexical retrieval.
export const width=30,decoderStart=26,passes=12;
export const score=(w,x)=>w.reduce((v,a,j)=>v+a*x[j],0);
export function order(w,X){
 const scores=X.map(x=>score(w,x));
 return X.map((_,i)=>i).sort((a,b)=>scores[b]-scores[a]||a-b);
}
export const erase=x=>x.map((v,j)=>j>=decoderStart?0:v);
export function train(lessons,{plain=false,uniform=false}={}){
 const w=Array(width).fill(0),sum=w.slice(),trace=[];
 for(let pass=0;pass<passes;pass++){
  let errors=0,updates=0;
  for(let j=0;j<lessons.length;j++){
   const [hard,...rows]=lessons[(j+pass*17)%lessons.length];
   const [pos,...others]=rows;
   const loss=()=>score(w,pos)-score(w,others[order(w,others)[0]]);
   if(loss()<=0)errors++;
   for(let k=0;k<(!uniform&&hard?3:1);k++){
    const rival=others[order(w,others)[0]];
    if(score(w,pos)-score(w,rival)<192){
     updates++;
     for(let h=0;h<(plain?decoderStart:width);h++)w[h]+=pos[h]-rival[h];
    }
   }
   for(let h=0;h<width;h++)sum[h]+=w[h];
  }
  trace.push([errors,updates]);
 }
 return {w:sum,trace};
}
export const serialize=(tag,m)=>['SSGI75 '+tag,...m.trace.map(v=>v.join(',')),m.w.join(',')].join('\n')+'\n';
export function route(signals,request){
 if(!Array.isArray(signals))return 2;
 if(signals.includes(1))return 1;
 if(request!==false||signals.length!==10||[...signals].some(v=>v!==0))return 2;
 return 0;
}
export const methods=['rank','noGen2','uniform','initial','phase74','majority','exact','nearest','keyword','bayes','schema','fixed'];
