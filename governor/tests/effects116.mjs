import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import data from '../effects116/records.json' with {type:'json'};
import {analysis,bounds,forecast,project,settle,timing} from '../effects116/model.mjs';
import {join} from '../effects116/collect.mjs';
import {pair} from '../effects116/chain.mjs';
const result=analysis(data);
assert.deepEqual(result,JSON.parse(read('effects116/results.json')));
const f=data.motions.find(v=>v.id===142681),prior=data.months.slice(0,6),post=data.months.slice(6);
assert.deepEqual(result.coverage,[365,1239,944,2601,1095,2,163636944]);
assert.deepEqual(result.launch,[137763,345600,0,0,207837]);
assert.equal(timing(100,99)[2],1);
assert.equal(timing(100,100)[2],0);
assert.equal(timing(100,101)[2],0);
for(const t of [-1,2592001,Infinity,0.5])assert.throws(()=>timing(1,t));
const bad=[
 x=>x.months[4].rows[1][2]++,x=>x.months[5].rows[5][3]++,
 x=>x.months[3].rows[1][1]=600,x=>x.months[8].rows[0][0]=x.months[0].rows[0][0],
 x=>x.months[1].last=x.months[1].first,x=>x.months[6].v=1,
 x=>x.months[7].rows[0][6]=99,x=>x.months[7].rows[0][7]=40,
 x=>x.months[10].cap=1,x=>x.months[6].x=0,x=>x.months[8].floor=0,
 x=>x.months[0].days++,x=>x.months.pop(),x=>x.swap[1]=1,x=>x.swap[0]++,
 x=>x.motions[0].executed=1,x=>x.motions[1].floor=0,x=>x.motions[2].decided=0,
 x=>x.motions[3].decided=x.motions[3].executed+1,x=>x.rounds.pop()
];
for(const mutate of bad){
 const x=structuredClone(data);mutate(x);assert.throws(()=>analysis(x),String(mutate));
}
assert.throws(()=>forecast([...prior,post[0]],f));
assert.throws(()=>forecast([...prior.slice(1),post[0]],f));
// Construct a different, internally consistent payout history and change the later vote date.
const changed=structuredClone(data);
for(const m of changed.months.slice(6))for(const row of m.rows){
 if(!row[8])continue;
 row[3]+=10;
 row[2]=Number(BigInt(row[3])*100000000n/BigInt(Math.max(m.x,m.floor)));
}
changed.motions[1].decided++;changed.motions[1].executed++;
assert.deepEqual(analysis(changed).prior,result.prior);
assert.notDeepEqual(analysis(changed).scored,result.scored);
// Repeated exposure ends at the exclusive boundary and cannot stack.
const one={first:'2026-08-01',last:'2026-08-02',x:1,floor:20000,rows:[['p',30000,20,2]]};
const day=['p',6,3],days=new Map([[one.first,[day]], [one.last,[day]]]);
const window={from:one.first,until:one.last,keys:['p']};
const joined=join(one,days,[window,window]);
assert.deepEqual(joined.rows[0],[20,2,30000,6,3,1,1,1,2]);
assert.deepEqual(bounds(joined.rows[0],0),[9,10]);
assert.throws(()=>join(one,new Map(),[window]));
assert.throws(()=>join(one,new Map([[one.first,[day,day]]]),[window]));
const dest='0a'.repeat(32),zero=['k',0,dest],mint=[4,200,'0',dest];
assert.deepEqual(pair(200,[zero],[mint]),[['k',0,4,0]]);
for(const mints of [[],[mint,mint],[[4,199,'0',dest]],[[4,800,'0',dest]],[[4,200,'1',dest]],[[4,200,'0','0b'.repeat(32)]]]){
 assert.throws(()=>pair(200,[zero],mints));
}
assert.throws(()=>pair(200,[zero,zero],[mint]));
for(const [x,p] of [[9999,0],[30001,0],[15000,1],[15222.5,50],[Infinity,25]])assert.throws(()=>project(post,x,p));
for(const p of [0,25,50]){
 let prev=Infinity;
 for(let floor=10000;floor<=30000;floor+=100){
  const [[lo,hi]]=project(post,floor,p);
  assert(lo<=prev&&lo<=hi);prev=lo;
 }
}
// Verify all quarter-cut and no-cut endpoints over representative daily residues.
for(let y=0;y<=512;y++)for(const p of [0,25,50]){
 const range=bounds([0,0,0,y,y,1,y%2],p);
 const possibilities=Array.from({length:200},(_,j)=>Math.floor((200*y+j)*(100-p)/10000));
 assert.deepEqual(range,[Math.min(...possibilities),Math.max(...possibilities)]);
}
assert.deepEqual(settle(post[3],10000,50),settle(post[3],20000,50));
assert.deepEqual(settle(post[0],20000,0),settle(post[0],20000,50));
for(const [x,c,lo,hi] of result.paths)assert.deepEqual(project(post,x,c)[0],[lo,hi]);
console.log('Passed',bad.length,'mutations, 603 policy settings, 1,539 rounding cases, chronology and overlap checks');
