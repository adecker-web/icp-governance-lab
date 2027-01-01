import assert from 'node:assert/strict';
import {fit,predict,audit,candidate} from '../transfer105/model.mjs';
import {build} from '../transfer105/source.mjs';
import data from '../transfer105/input.json' with {type:'json'};
import fixed from '../transfer105/lock.json' with {type:'json'};
import records from '../transfer105/records.json' with {type:'json'};
import older from '../joint104/records.json' with {type:'json'};
assert.deepEqual(data,build());
const train=data.train.map(r=>r.code),model=fit(train);
assert.deepEqual(model,fixed.model);
assert.deepEqual(fit(train.toReversed()),model);
for(const row of [[],[0,1,2,1,1,1,1,1,1,1],[0,0,0,2,3,3,3,3,1,2],[0,1,0,0,0,0,0,0,53,1]])assert.throws(()=>fit([row]));
for(const x of [[0,0,0,1,2,0,0],[2,0,0,1,1,1,0],[3,1,4,1.25,0,0,0],[0,1,0,1,0,47,1],[],[1,1,6,1,1,0,0]])assert.deepEqual(predict(model,x),[0]);
const one=(a,b)=>[0,0,2,3,3,3,3,3,a,b];
const test=[0,0,0,1000,0,0,0];
for(const [u,v] of [[1,2],[2,1],[1,1]]){
 const m=fit([one(1,1),one(u,v)]);
 assert.equal(predict(m,test)[5],0);
 assert.equal(predict(m,test)[9],0);
}
assert.equal(predict(fit([one(1,1),one(2,2)]),test)[5],8);
const modes=['both','month','family'];
let count=0;
function check(x,mode='both'){
 const answer=predict(model,x,mode);
 const [ok,d,t,later,none,k,g,n,drop,reason,scenarios]=answer;
 assert.ok(ok&&t<=d&&d<=10000&&t+later+none===10000);
 assert.equal(k>0,g>0);
 const {choices,folds}=audit(model,x,mode);
 assert.equal(scenarios,folds.length);
 const win=choices[k];
 assert.deepEqual([win.by,win.next,win.worst.code,win.worst.joint,win.worst.n],[d,t,drop,g,n]);
 if(k)assert.ok(win.tests.every(v=>v.n>0&&v.deadline>=0&&v.soon>=0&&v.joint>0&&v.joint*n>=g*v.n));
 if(!reason)assert.ok(folds.some(r=>!r[3]));
 for(const v of choices)if(v.safe){
  const a=v.worst.joint*n,b=v.worst.n*g;
  assert.ok(a<=b&&(v.k>=k||a<b));
 }
 count++;
}
for(const [i,r] of records.entries()){
 assert.deepEqual(predict(model,r.x),r.answer);
 assert.deepEqual(r.answer.slice(11,15),[...older[i].answer.slice(1,3),...older[i].answer.slice(7,9)]);
 for(const mode of modes)check(r.x,mode);
}
for(let i=0;i<48;i++)for(const p of [0,1,999,4999,5000,5001,7777,9999,10000])for(const q of [0,Math.floor(p/2),p]){
 const x=[Math.floor(i/12),Math.floor(i/6)%2,i%6,p,q,0,0];
 check(x);
 for(let k=0;k<=8;k++){
  const [d,t]=candidate(x,model[i],k);
  assert.ok(d>=t&&d<=10000&&t>=0);
 }
}
let boundaries=0;
for(const r of records.filter(r=>r.x[0]===0&&r.x[1]===1)){
 const cell=model[r.j+6];
 for(let a=0;a<=47;a++)for(let b=0;a+b<=47;b++)for(let k=0;k<=8;k++){
  const [,,p,q]=candidate([...r.x.slice(0,5),a,b],cell,k);
  assert.ok(q>=0&&q<=p&&p<=10000);boundaries++;
 }
}
console.log('Checked',count,'selection decisions and',boundaries,'rollout boundaries.');
