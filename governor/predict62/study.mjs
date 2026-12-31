import {drafts,metrics,differences} from '../repair60/study.mjs';
import {count,tally} from '../concept58/logic.mjs';
import {authorizes} from '../scope57/logic.mjs';
import {generate as replay,reference,render} from '../compose61/programs.mjs';
import {vocab,checkTerms,slot} from '../compose61/source.mjs';
import {parse,execute,combined,transition} from '../compose61/reader.mjs';
import {challenge,slots,consequences} from './inference.mjs';
import {variants,review} from './check.mjs';
import {generate} from './programs.mjs';
export const methods=['previous','direct','winner','native'];
export const programs=name=>name==='retest'?replay():generate();
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const must=(v,m)=>{if(!v)throw Error(m)};
const final=log=>combined(log.at(-1));
export function forecast(s,t,pred,table){
 const prior=pred.arms.previous[s],scores=Array(20).fill(0),q=pred.probes[s];
 const start=[10,15,16][t];
 must(q.length===[5,1,4][t],'Missing forecast');
 q.forEach((v,i)=>scores[start+i]=v);
 return challenge(t,prior,scores,table);
}
export function terms(groups,pred,table){
 const {arms}=pred,truth=vocab(groups),changed=[],scores={},questions=Array.from({length:10},()=>[0,0]);
 for(const k of methods)scores[k]={right:[0,0,0],errors:[]};
 for(const [s,y] of Object.entries(truth)){
  const t=slot(y),z=forecast(s,t,pred,table);
  must(z.native===arms.native[s]&&z.winner===arms.winner[s],'Challenge mismatch');
  if(z.native!==z.previous)changed.push([s,z.previous,z.native,y]);
  for(const [i,b] of consequences(y,table).entries()){
   const a=questions[[0,5,6][t]+i];a[0]+=+((z.probe[i]>0)===b);a[1]++;
  }
  for(const k of methods){
   const q=arms[k][s];
   must(slots[t].includes(q),'Unrecognized result');
   if(q===y)scores[k].right[t]++;else scores[k].errors.push([s,q,y]);
  }
 }
 return {scores,changed,questions};
}
export function short(groups,arms){
 const bank=groups.slice(0,6),rows=drafts(bank,arms,methods);
 must(new Set(rows.map(r=>r.text)).size===1088,'Duplicate drafts');
 const scores=Object.fromEntries(methods.map(k=>[k,metrics(bank,rows,k,arms[k])]));
 const {cases,corrected,regressed}=differences(rows);
 return {scores,changes:Object.fromEntries(Object.entries(cases).map(([k,a])=>[k,a.length])),corrected,regressed};
}
export function force(groups,arms,table){
 const scores={};
 for(const key of methods){
  const initial=count(),later=count(),delayed=[];
  for(const [s,y] of Object.entries(vocab(groups)))if(y<4){
   const m=[1,2,5,8][arms[key][s]],a=m|1,b=[1,2,5,8][y]|1;
   const c=transition(table,8,m,1)|1,d=[2,1,8,5][y]|1;
   tally(initial,[a],[b]);tally(later,[c],[d]);
   if(authorizes(a)===authorizes(b)&&authorizes(c)!==authorizes(d))delayed.push(s);
  }
  scores[key]={initial,later,delayed};
 }
 return scores;
}
function results(){
 return {all:count(),sets:Array.from({length:4},count),traces:0,pairs:0,initialRight:0,
  delayed:0,delayedGrant:0,delayedMiss:0,firstWrong:null,firstMiss:null};
}
export function long(name,groups,arms,table){
 const list=programs(name),texts=list.map(p=>render(p,groups));
 must(list.length===1024&&new Set(texts).size===list.length,'Invalid programs');
 const scores=Object.fromEntries(methods.map(k=>[k,results()]));
 const changes={fixed:0,regressed:0,blocked:0,introduced:0,recovered:0,newMisses:0};
 const incidents=[];
 const evidence={questions:0,every:0,terms:0,everyTerms:0,unneeded:0,candidates:0,checked:0,held:0,
  outside:0,wrongGrant:0,missedGrant:0,prevented:0,recovered:0,maxErrors:0,exhaustive:0};
 const truth=vocab(groups),source=checkTerms(groups),prices=new Map(source.terms.map(q=>[q.s,q.steps.length]));
 const asked=new Set(),used=new Set();
 for(const [i,p] of list.entries()){
  const text=texts[i],ref=[0,1,2,3].map(w=>reference(p,w)),want=ref.map(final),got={};
  for(const k of methods){
   const r=scores[k],parsed=parse(text,arms[k]);
   const logs=want.map((_,w)=>execute(parsed,w,table)),out=got[k]=logs.map(final);
   tally(r.all,out,want);tally(r.sets[p.block],out,want);
   for(const [w,x] of logs.entries()){
    const correct=authorizes(want[w]),grant=authorizes(out[w]);
    r.traces+=+x.every((a,j)=>same(a,ref[w][j]));
    r.pairs+=+same(x.at(-1),ref[w].at(-1));
    if(grant&&!correct)r.firstWrong??=[i,w];
    if(!grant&&correct)r.firstMiss??=[i,w];
    if(authorizes(combined(x[0]))===authorizes(combined(ref[w][0]))){
     r.initialRight++;
     if(grant!==correct){
      r.delayed++;
      if(grant)r.delayedGrant++;else r.delayedMiss++;
     }
    }
   }
  }
  const search=variants(text,arms.native,table),keys=Object.keys(search.base);
  const errors=keys.filter(s=>search.base[s]!==truth[s]).length;
  evidence.maxErrors=Math.max(evidence.maxErrors,errors);
  for(const s of keys)used.add(s);
  const checked=executeAll(text,source.map,table);
  for(const [w,m] of want.entries()){
   const a=got.previous[w],b=got.native[w],yes=authorizes(m),old=authorizes(a),now=authorizes(b);
   changes.fixed+=+(a!==m&&b===m);changes.regressed+=+(a===m&&b!==m);
   changes.blocked+=+(old&&!now&&!yes);changes.introduced+=+(!old&&now&&!yes);
   changes.recovered+=+(!old&&now&&yes);changes.newMisses+=+(old&&!now&&yes);
   if(name==='retest'&&old&&!yes)incidents.push({program:i+1,w,a,b,m,blocked:!now});
   const z=review(search,w,s=>source.map[s]);
   must(z.initial===now&&checked[w]===m,'Decision disagreement');
   if(errors<=1)must(z.allow===yes,'Conditional guarantee failed');
   else evidence.outside++;
   evidence.everyTerms+=keys.length;evidence.terms+=z.keys.length;
   evidence.every+=keys.reduce((v,s)=>v+prices.get(s),0);
   evidence.questions+=z.keys.reduce((v,s)=>v+prices.get(s),0);
   for(const s of z.keys)asked.add(s);
   evidence.candidates+=search.all.length;
   // For each possible single misreading, the sensitive term, if any,
   // either exposes the change or the original decision still holds.
   for(const q of search.all){
    must(z.keys.includes(q.s)||q.allow[w]===z.initial,'Omitted sensitive term');
    evidence.exhaustive++;
   }
   evidence.unneeded+=+(z.keys.length===0);
   if(z.allow===null)evidence.held++;
   else{
    evidence.checked++;
    evidence.wrongGrant+=+(z.allow&&!yes);evidence.missedGrant+=+(!z.allow&&yes);
    evidence.prevented+=+(now&&!yes&&!z.allow);evidence.recovered+=+(!now&&yes&&z.allow);
   }
  }
 }
 const cost=set=>[...set].reduce((n,s)=>n+prices.get(s),0);
 evidence.cached={asked:asked.size,all:used.size,questions:cost(asked),every:cost(used)};
 return {scores,changes,incidents,evidence};
}
function executeAll(text,map,table){
 const parsed=parse(text,map);
 return [0,1,2,3].map(w=>final(execute(parsed,w,table)));
}
