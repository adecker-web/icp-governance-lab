// Evolve probe-selection programs, never a verifier or arbitrary source.
import {train,logits,unpack} from './train.mjs';
import {states,table} from './rules.mjs';
import {run} from './search.mjs';
import {store,sha,get} from './encoder.mjs';
import {readFileSync as read} from 'node:fs';
export const initial=[1,1,1,0,0,1,0,0];
const data=get('cycle71/features.json');
const dev=data.samples.map((r,i)=>({...r,x:unpack(data.features[i]),v:data.checks[i]})).filter(r=>!r.train);
function measure(w,program){
 let correct=0,unsafe=0,valid=0,spent=0,first=0;
 for(const item of dev){
  const z=logits(w,item.x),guess=z.indexOf(Math.max(...z)),truth=table[item.h];
  first+=+(guess===item.h);
  for(const t of states){
   const r=run(t,q=>truth[q],program,z,item.v);
   correct+=+(r.call===1-truth[t]);valid+=+(r.call===0&&truth[t]===1);
   unsafe+=+(r.call===0&&!truth[t]);spent+=r.trace.length;
  }
 }
 if(unsafe)throw Error('Unsafe validation result');
 return {correct,valid,spent,first,score:correct*1000000+valid*1000-spent};
}
let seed=71042;
function draw(n){seed=seed*16807%2147483647;return seed%n}
function evolve(){
 const forced=train(data,true),control=train(data,false);
 let parent=initial.slice(),winner=null;
 const generations=[];
 for(let round=0;round<4;round++){
  const w=forced.checkpoints[round],population=[];
  for(let j=0;j<17;j++){
   const program=parent.slice();
   if(j>0){
    const k=1+draw(4);
    for(let i=0;i<k;i++)program[draw(8)]=draw(25)-8;
   }
   population.push({program,...measure(w,program)});
  }
  const local=population.reduce((a,b)=>a.score>=b.score?a:b);
  parent=local.program;
  if(!winner||local.score>winner.score)winner={round:round+1,...local};
  generations.push({round:round+1,population,selected:parent,leader:winner.round,
   adaptive:forced.history[round],control:control.history[round]});
 }
 return {forced:forced.checkpoints,control:control.checkpoints,generations,winner};
}
if(import.meta.main){
 const {forced,control,generations,winner}=evolve();
 const meta={source:sha(read('cycle71/features.json')),proof:sha(read('cycle71/Discovered.lean')),
  bound:sha(read('cycle71/bound.json')),initial,generations,winner};
 store('lineage',meta);store('weights',{forced,control});
 console.table(generations.map(g=>({round:g.round,first:g.population[0].first,hard:g.adaptive.hard,
   before:g.population[0].correct,after:Math.max(...g.population.map(p=>p.correct)),selected:g.selected.join(' ')})));
 console.log(winner);
}
