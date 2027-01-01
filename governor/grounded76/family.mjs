// The split is label blind and uses the transitive closure, including bridges through other titles.
const omit=new Set('a an and the on at by in is for as to of with from this all some its no number revision identifier link'.split(' '));
export const words=name=>name.split(' ').filter(w=>w&&!omit.has(w));
export function common(a,b){
 let n=0;
 for(const x of a)if(b.has(x))n++;
 return n;
}
export function families(names){
 const parent=names.map((_,i)=>i),prefix=names.map(words).map(w=>w.length>=3?w.slice(0,3).join(' '):null);
 const sets=names.map(s=>new Set(s.split(' ').filter(Boolean)));
 function root(i){while(parent[i]!==i)i=parent[i];return i}
 for(let i=0;i<names.length;i++){
  if(!names[i])continue;
  for(let j=0;j<i;j++){
   const n=common(sets[i],sets[j]);
   if(names[i]===names[j]||(prefix[i]&&prefix[i]===prefix[j])||100*n>=55*(sets[i].size+sets[j].size-n)){
    const a=root(i),b=root(j);parent[Math.max(a,b)]=Math.min(a,b);
   }
  }
 }
 return names.map((_,i)=>root(i));
}
