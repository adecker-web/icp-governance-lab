import {drafts,metrics,differences} from '../repair60/study.mjs';
import {count,cells,tally} from '../concept58/logic.mjs';
import {authorizes,clash} from '../scope57/logic.mjs';
import {generate,reference,render} from './programs.mjs';
import {vocab,checkTerms} from './source.mjs';
import {parse,execute,combined} from './reader.mjs';
export const flatArms=['previous','native','noPrior','words'];
export const programArms=['native','noPrior','words','none','last','backwards','given','verified'];
const require=(v,s)=>{if(!v)throw Error(s)};
export function flat(groups,arms){
 const list=groups.slice(0,6),rows=drafts(list,arms,flatArms);
 require(new Set(rows.map(r=>r.text)).size===1088,'Duplicate draft');
 const scores={};
 for(const k of flatArms)scores[k]=metrics(list,rows,k,arms[k]);
 const {cases,corrected,regressed}=differences(rows);
 const changes=Object.fromEntries(Object.entries(cases).map(([k,v])=>[k,v.length]));
 return {scores,changes,corrected,regressed};
}
export function wordScores(groups,arms){
 const truth=Object.entries(vocab(groups)),scores={};
 for(const key of flatArms){
  const errors=[],right=[0,0,0],total=[0,0,0];
  for(const [s,y] of truth){
   const t=y<4?0:y<6?1:2;
   if(t===2&&key==='previous')continue;
   const k=arms[key][s];
   require(Number.isInteger(k)&&k>=[0,4,6][t]&&k<[4,6,10][t],'Missing or mistyped prediction');
   total[t]++;
   if(k===y)right[t]++;else errors.push([s,k,y]);
  }
  scores[key]={right,total,errors};
 }
 return scores;
}
const samePair=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const equalLog=(a,b)=>a.length===b.length&&a.every((v,i)=>samePair(v,b[i]));
export function inspect(p,w,groups,map,table,mode='ordered'){
 const text=render(p,groups),parsed=parse(text,map);
 const actual=execute(parsed,w,table,mode),ref=reference(p,w);
 if(!actual)throw Error('Unable to interpret program');
 return {text,parsed,actual,ref,got:combined(actual.at(-1)),want:combined(ref.at(-1))};
}
export function evaluate(groups,arms,table,which=programArms){
 const programs=generate();
 const texts=programs.map(p=>render(p,groups));
 require(new Set(texts).size===1024,'Nonunique programs');
 const scores={},truth=vocab(groups),verified=checkTerms(groups);
 const examples={};
 for(const name of which){
  const mode=['none','last','backwards'].includes(name)?name:'ordered';
  const map=name==='given'?truth:name==='verified'?verified.map:arms[name]??arms.native;
  const sets=Array.from({length:4},count),all=count();
  let pairs=0,traces=0,isolated=0,order=0,orderRight=0,changed=0,spuriousOrder=0,grants=0;
  const byProgram=[];
  for(const [i,p] of programs.entries()){
   const parsed=parse(texts[i],map);
   require(parsed,'Parse failure');
   const renamed=parse(render(p,groups,['dune','brook']),map);
   const got=[],want=[];
   for(let w=0;w<4;w++){
    const ref=reference(p,w),actual=execute(parsed,w,table,mode);
    require(actual&&equalLog(actual,execute(renamed,w,table,mode)),'Renaming changed result');
    const a=combined(actual.at(-1)),b=combined(ref.at(-1));
    got.push(a);want.push(b);grants+=+authorizes(b);
    pairs+=+samePair(actual.at(-1),ref.at(-1));traces+=+equalLog(actual,ref);
    if(mode==='ordered')for(const [j,e] of parsed.steps.entries()){
     const other=1-e.target;
     require(actual[j][other]===actual[j+1][other],'Wrong target');
     if(!(e.on>>w&1))require(samePair(actual[j],actual[j+1]),'Inactive edit');
     isolated++;
    }
    if(name==='native'){
     const add=k=>{examples[k]??=[i,w]};
     if(a!==b)add('error');
     if(authorizes(a)&&!authorizes(b))add('falseGrant');
     if(authorizes(b)&&!authorizes(a))add('miss');
     if(a===b&&clash(b))add('conflict');
     if(a===b&&!samePair(actual.at(-1),ref.at(-1)))add('masked');
     if(p.block===3&&equalLog(actual,ref))add('long');
    }
   }
   if(p.block===2&&i%2===1){
    const other=byProgram[i-1];
    for(let w=0;w<4;w++){
     const diff=want[w]!==other.want[w],found=got[w]!==other.got[w];
     if(diff){
      order++;changed+=+found;
      orderRight+=+(got[w]===want[w]&&other.got[w]===other.want[w]);
      if(name==='native'&&authorizes(want[w])!==authorizes(other.want[w]))examples.order??=[i-1,w];
     }else spuriousOrder+=+found;
    }
   }
   byProgram.push({got,want});
   tally(all,got,want);tally(sets[p.block],got,want);
  }
  require(all.contexts===4096&&order>0,'Unexpected test size');
  if(['verified','given'].includes(name))require(traces===4096,'Reference mismatch');
  scores[name]={all,sets,pairs,traces,isolated,order,orderRight,changed,spuriousOrder,grants};
 }
 return {scores,examples};
}
