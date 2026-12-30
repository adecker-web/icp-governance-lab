import assert from 'node:assert/strict';
export function requests(x){
 return [[x.prompt,x.second],[x.second,x.prompt]].map(([main,other])=>[main,x.context.split('.')[0]+'. Related: '+Array.from(other).slice(8,106).join('')]);
}
export function generate(a,b){
 const code=[a.primary,a.secondary,a.shape,b.primary,b.secondary,b.shape];
 code.forEach((v,i)=>assert.ok(Number.isInteger(v)&&v>=0&&v<(i%3===2?3:6)));
 const base=[0,1,2,3,4,5];
 const order=[...new Set([a.primary,b.primary,a.secondary,b.secondary,...base])];
 const repeat=[order[1],order[0]];
 const adaptive=[...order,...repeat],control=[...base,...repeat.toSorted((i,j)=>i-j)];
 for(const arm of [adaptive,control])arm.splice(2+a.shape,0,6);
 return {code,adaptive,control,shape:b.shape};
}
