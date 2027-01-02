// Two-player fictitious play after the locked exercise. The challenger
// chooses the participation environment and kind of claim. The reviewer
// chooses how much additional language evidence to require in that setting.
// Neither player can waive a mandatory hold. No strategy enters a live vote.
import assert from 'node:assert/strict';
import {margin,review} from './policy.mjs';
import {seats,packet,scenarios} from './game.mjs';
import {trainIDs,testIDs,at} from './lessons.mjs';
import fixed from './lock.json' with {type:'json'};
import {save} from './io.mjs';
const h=fixed.head;
// One unit is a quarter of the mean training class margin.
const strategies=[];
for(const usual of [0,1,2,4,8])for(const thin of [0,1,2,4,8])if(thin>=usual)strategies.push([usual,thin]);
const envs=[
 ['usual',seats,0],['thin',seats.with(9,1000),1],
 ['below threshold',seats.with(9,999),1],['four approvals',scenarios[17][1],1],
 ['control overlap',scenarios[16][1],1],['changed follows',scenarios[21][1],1]
];
const moves=envs.flatMap(([name,x,thin],i)=>[0,1].map(kind=>({name,x,thin,kind,blocked:i>=2})));
function losses(ids){
 const games=moves.map(({x,kind})=>ids.map(i=>{
  const v=at(i)[kind];
  return [review(h,x,v,packet)[1],4*margin(h,v)];
 }));
 return strategies.map(s=>moves.map(({thin,kind,blocked},j)=>{
  const passed=games[j].filter(([stop,z])=>!stop&&z>=h.norm*s[thin]).length;
  if(blocked){assert.equal(passed,0);return 0}
  // Unit cost per clean hold. Missing a contradiction costs four. The
  // double loss near the turnout boundary is a stress assumption.
  return kind?ids.length-passed:passed*4*(thin?2:1);
 }));
}
function solve(A,rounds){
 const u=A.map(()=>0),v=A[0].map(()=>0),policy=u.slice(),challenge=v.slice();
 for(let k=0;k<rounds;k++){
  const i=u.indexOf(Math.min(...u)),j=v.indexOf(Math.max(...v));
  policy[i]++;challenge[j]++;
  for(const r of u.keys())u[r]+=A[r][j];
  for(const c of v.keys())v[c]+=A[i][c];
 }
 return {rounds,policy,challenge,lower:Math.min(...u)/rounds,upper:Math.max(...v)/rounds};
}
function evaluate(A,fit,n){
 const expected=A[0].map((_,j)=>fit.policy.reduce((s,w,i)=>s+w*A[i][j],0)/(fit.rounds*n));
 return {originalWorst:Math.max(...A[0])/n,mixtureWorst:Math.max(...expected),expected,
  cleanHeld:expected[1],thinCleanHeld:expected[3],conflictMissed:expected[0]/4,thinMissed:expected[2]/8};
}
const A=losses(trainIDs),fit=solve(A,4096),B=losses(testIDs);
assert.equal(fit.policy.reduce((a,b)=>a+b),fit.rounds);
assert.ok(fit.lower<=fit.upper);
const development=evaluate(A,fit,trainIDs.length),exercise=evaluate(B,fit,testIDs.length);
assert.ok(Math.abs(fit.upper-development.mixtureWorst*trainIDs.length)<1e-10);
const result={exploratory:true,strategies,environments:envs.map(v=>v[0]),fit,development,exercise,
 promotion:false,reason:'Reused test wording. No prospective participation evidence.'};
save('selfplay',result);
console.log({fit,exercise});
