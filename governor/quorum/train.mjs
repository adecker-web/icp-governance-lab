// Four-bit training examples, ordered by the seat's feature list.
// Each number is a synthetic scenario. Bit zero denotes the first feature.
// The groups are judgments about warning patterns, never observed outcomes.
export const roles=[
 ['Registry review','SmolLM2',[0]],
 ['Rollback review','SmolLM2',[1]],
 ['Release stability','Decision tree',[1,2,7,4]],
 ['Rollout scope','Decision tree',[3,5,6,2]],
 ['Risk agreement','Bernoulli NB',[0,1,2,4]],
 ['Compatibility','Bernoulli NB',[3,7,0,5]],
 ['First exposure','3-nearest neighbors',[6,5,2,1]],
 ['Warning spread','3-nearest neighbors',[4,0,1,3]]
];
const lessons=[
 [[0,1,4,8,9,12],[2,3,5,6,7,10,11,13,14,15]],
 [[0,2,4,6,8,12],[1,3,5,7,9,10,11,13,14,15]],
 [[0,1,2,4,8,9],[3,5,6,7,10,11,12,13,14,15]],
 [[0,2,4,6,8,12],[1,3,5,7,9,10,11,13,14,15]],
 [[0,1,2,3,4,8],[5,7,10,11,12,15]],
 [[0,1,2,4,8,10],[3,5,6,7,12,15]]
];
function tree(xs){
 const part=(rows,j,v)=>rows.filter(x=>(x[0]>>j&1)===v);
 const loss=rows=>{
   const k=rows.reduce((n,x)=>n+x[1],0);
   return rows.length?k*(rows.length-k)/rows.length:0;
 };
 function split(rows){
   const score=j=>loss(part(rows,j,0))+loss(part(rows,j,1));
   return [0,1,2,3].sort((a,b)=>score(a)-score(b)||a-b)[0];
 }
 const top=split(xs),sides=[0,1].map(k=>part(xs,top,k)),children=sides.map(split);
 const leaves=sides.flatMap((s,j)=>[0,1].map(k=>{
   const r=part(s,children[j],k),sample=r.length?r:s;
   return Number(2*sample.reduce((n,x)=>n+x[1],0)>=sample.length);
 }));
 return [top,...children,...leaves];
}
function bayes(groups){
 // Store smoothed counts and class size. At inference multiply the four
 // likelihoods by the empirical class prior using integer cross products.
 return groups.flatMap(group=>[group.length,...[0,1,2,3].map(j=>1+group.filter(x=>x>>j&1).length)]);
}
export const models=roles.map(([, ,fields],k)=>{
 if(k<2)return fields;
 const groups=lessons[k-2],xs=groups.flatMap((g,label)=>g.map(x=>[x,label]));
 if(new Set(xs.map(([x])=>x)).size!==xs.length)throw Error('Conflicting training example');
 return [...fields,...(k<4?tree(xs):k<6?bayes(groups):xs.sort((a,b)=>a[0]-b[0]).flat())];
});
