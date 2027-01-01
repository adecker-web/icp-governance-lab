import {rules,states,universe,members,yes,answer,verifyTrace} from './rules.mjs';
import {ensure} from '../integrated68/kernel.mjs';
import {mass} from './train.mjs';
import bounds from './bound.json' with {type:'json'};
// Search never receives the source table for a case. The only way to
// observe a result is to spend a query through the reader callback.
const count=Array.from({length:4096},(_,i)=>members(i).length);
const impossible=bounds.pairs.map(g=>g.map(([a,b])=>(1<<a)|(1<<b)));
function closed(t,m){
 return answer(m,t)!==2||!m||impossible[t].includes(m);
}
const choices=new Map();
function branches(t,m){
 const code=4096*t+m;
 if(!choices.has(code)){
  const actions=[];
  for(const q of states){
   const pos=m&yes[q],neg=m&~yes[q];
   if(t===q||!pos||!neg)continue;
   // Balance, opposite-verdict pairs separated, one-step certificates
   // and closeness to the actual scenario. Each is an integer feature.
   const p=count[pos&yes[t]],n=count[neg&yes[t]];
   const immediate=(answer(pos,t)!==2?count[pos]:0)+(answer(neg,t)!==2?count[neg]:0);
   const basic=[count[pos]*count[neg],p*(count[neg]-n)+n*(count[pos]-p),immediate*3,
    3-count[(q+1)^(t+1)]];
   actions.push({q,pos,neg,basic});
  }
  choices.set(code,actions);
 }
 return choices.get(code);
}
// Exact dynamic programming for a uniform prior. Lexicographic objective:
// resolved decisions, valid grants, then fewer queries across the cohort.
const memo=new Map();
export function optimal(t,m,depth){
 const code=(6*depth+t)*4096+m;
 if(memo.has(code))return memo.get(code);
 let best={q:-1,score:0};
 if(answer(m,t)!==2)best.score=count[m]*(10000+(answer(m,t)===0?100:0));
 else if(depth>0&&!closed(t,m)){
  for(const a of branches(t,m)){
   const score=optimal(t,a.pos,depth-1).score+optimal(t,a.neg,depth-1).score-count[m];
   if(score>best.score)best={q:a.q,score};
  }
 }
 memo.set(code,best);return best;
}
export function nextProbe(t,m,left,strategy,logit){
 if(!left||closed(t,m))return -1;
 if(strategy==='exact')return optimal(t,m,left).q;
 const opts=branches(t,m);
 if(strategy==='order')return opts[0]?.q??-1;
 ensure(Array.isArray(strategy)&&strategy.length===8&&strategy.every(v=>Number.isInteger(v)&&Math.abs(v)<=16));
 ensure(logit?.length===12&&logit.every(Number.isSafeInteger));
 const remaining=members(m),p=logit.map(mass),sum=remaining.reduce((s,h)=>s+p[h],0);
 let best=-Infinity,choice=-1;
 const peak=Math.max(...remaining.map(h=>logit[h])),leaders=remaining.filter(h=>logit[h]===peak);
 for(const a of opts){
  const dp=optimal(t,a.pos,left-1).score+optimal(t,a.neg,left-1).score-count[m];
  const resolved=Math.max(0,Math.floor((dp+96)/10000));
  let immediate=0,unique=0,reduction=0;
  for(const h of remaining){
   const branch=(a.pos>>h)&1?a.pos:a.neg;
   if(answer(branch,t)!==2)immediate+=p[h];
   if(leaders.length===1&&leaders[0]===h)unique=count[m]-count[branch];
   reduction+=p[h]*(count[m]-count[branch]);
  }
  const f=[...a.basic,3*resolved,Math.floor(32*immediate/sum),2*unique,Math.floor(3*reduction/sum)];
  const utility=f.reduce((s,x,i)=>s+x*strategy[i],0);
  if(utility>best){best=utility;choice=a.q}
 }
 return choice;
}
export function run(t,read,strategy,logit,v,budget=3){
 ensure(states.includes(t)&&Number.isInteger(budget)&&budget>=0&&budget<=5);
 const trace=[];let m=universe;
 while(trace.length<budget){
  const q=nextProbe(t,m,budget-trace.length,strategy,logit);
  if(q===-1)break;
  const b=read(q);
  ensure([0,1,2].includes(b),'Bad response');
  trace.push([q,b]);m=b===2?0:m&(b?yes[q]:~yes[q]);
  if(!m)break;
 }
 const result=verifyTrace({t,trace,v});ensure(m===result.m);
 return {trace,...result};
}
