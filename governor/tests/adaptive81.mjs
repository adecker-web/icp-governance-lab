import assert from 'node:assert/strict';
import {plan,fit,forecast,schedule} from '../adaptive81/model.mjs';
import model from '../adaptive81/model.json' with {type:'json'};
import training from '../adaptive81/training.json' with {type:'json'};
assert.deepEqual(fit(training.data),model);
for(let i=0;i<128;i++){
 const p=forecast(model,[i>>5,(i>>4)&1,i%16]);assert.equal(p.length,5);
 assert.ok(p.every(x=>x>=0&&x<=10000));
}
assert.equal(schedule(1999).length,3);assert.equal(schedule(2000).length,6);
const s=[1,2,2000],f=[0,1,2,8000];
const check=(flags,t,expected)=>assert.equal(plan([flags,s,f,t])[0][0],expected);
check([1,1,120,0,0,0],s,1);check([1,1,121,0,0,0],s,12);
check([1,2,0,0,0,0],s,5);check([1,2,0,1,0,0],s,13);
check([1,1,0,0,1,0],s,9);check([1,1,0,0,0,2],s,11);
check([2,1,0,1,0,0],s,0);check([1,1,0,1,0,0],s,0);
check([1,2,0,1,0,0],[1,3,4000],4);
check([1,2,0,1,0,0],[1,2,10000],3);
check([1,2,0,1,0,0],[1,2,8000],2);
check([1,2,0,1,0,0],[1,2,4000],7);
for(const bad of [null,[],[[1]],[[1,1,0,0,0,0],[],[],[]],[[1,2,0,1,0,0],[1,2],[2,1,1,3,3],[1,3]]])
 assert.deepEqual(plan(bad),[[0,2],[],[]]);
const sets=Array.from({length:31},(_,i)=>[1,2,3,4,5].filter(j=>(i+1)&(1<<(j-1))));
let edits=0,rollouts=0;
for(const start of sets)for(const end of sets)for(const target of sets){
 const add=target.filter(x=>!start.includes(x)),drop=start.filter(x=>!target.includes(x));
 if(!add.length&&!drop.length)continue;
 const flags=[1,2,0,Number(start!==end),0,0],request=[2,add.length,drop.length,...add,...drop];
 const [[reason,guard],op,result]=plan([flags,start,request,end]);
 const wanted=end.filter(x=>!drop.includes(x)).concat(add.filter(x=>!end.includes(x))).sort();
 assert.equal(guard,2);
 assert.deepEqual(plan([[...flags.slice(0,5),1],start,request,end]),[[10,1],[],[]]);
 if(!wanted.length)assert.equal(reason,0);
 else if(wanted.join()===end.join())assert.equal(reason,2);
 else{
  assert.deepEqual(result,wanted);
  const a=add.filter(n=>!end.includes(n)),b=drop.filter(n=>end.includes(n));
  assert.deepEqual(op,[2,a.length,b.length,...a,...b]);
 }
 edits++;
}
for(let a=0;a<=10000;a+=500)for(let b=0;b<=10000;b+=500)for(let c=0;c<=10000;c+=500){
 const q=[[2,3,1,Number(a!==b),0,0],[1,2,a],[0,1,2,c],[1,2,b]];
 const [[reason,guard],draft]=plan(q);
 assert.equal(guard,2);
 if(draft.length){
  assert.ok(draft[3]>b&&draft[3]<=c&&a<=b);
  if(reason===7)assert.ok(draft[3]<=b+2000);
 }else assert.ok(reason!==1);
 rollouts++;
}
console.log('Controlled only',edits,'membership combinations and holds,',rollouts,'rollouts, 128 risk cells');
