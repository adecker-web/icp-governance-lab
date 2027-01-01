import {inferTerm} from './network.mjs';
// All controls see the same training terms and resolved meanings.
export function controls(data,text,x){
 const y=data.rows.map(r=>inferTerm(r.replies));
 let best=-1,nearest=6,exact=6;
 const words=new Set(text.split(' '));
 for(const [i,row] of data.rows.entries()){
  if(row.term===text)exact=y[i];
  const left=new Set(row.term.split(' '));
  const score=[...left].filter(t=>words.has(t)).length/new Set([...words,...left]).size;
  if(score>best){best=score;nearest=y[i]}
 }
 // Infer whether changing status wordings reverses polarity on another
 // subject. Require a consistent transfer on every available bridge.
 const table=new Map(data.x.map(([a,b],i)=>[a*12+b,y[i]]));
 const proposed=new Set();
 for(let j=0;j<12;j++){
  const anchor=table.get(x[0]*12+j);
  if(anchor===undefined)continue;
  for(let i=0;i<18;i++){
   const l=table.get(i*12+j),r=table.get(i*12+x[1]);
   if(l===undefined||r===undefined||l%3!==r%3)continue;
   proposed.add(l===r?anchor:(anchor+3)%6);
  }
 }
 return {exact,nearest,transfer:proposed.size===1?[...proposed][0]:6};
}
