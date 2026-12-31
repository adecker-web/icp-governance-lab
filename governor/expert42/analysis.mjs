import {run as base,sum,pop,recommend} from '../swarm41/replay.mjs';
import {score} from '../swarm41/analysis.mjs';
import {teams} from '../swarm41/dockets.mjs';
import {mixed} from '../swarm40/evidence.mjs';
import oldKey from '../swarm41/key.json' with {type:'json'};
import current from './key.json' with {type:'json'};
import answers from './answers.json' with {type:'json'};
import pairs from './contrast.json' with {type:'json'};
import {appeal,reviewable,reviews,clear} from './policy.mjs';
import {solve,names,domains} from './arithmetic.mjs';
export const learners=['SmolLM2 router','Word Bayes','Character similarity','Linear perceptron'];
const permission=[
 ['Governor alone',r=>r.governor],['512-agent majority',r=>r.yes>256],['Phase 41 council',r=>r.admit],
 ...learners.slice(1).map((s,i)=>[s,r=>r.votes[i]===1]),
 ['Wording filter alone',r=>r.clear],
 ['Phase 42 appeal',r=>r.candidate]
];
function scored(rows){
 const scores=permission.map(([name,calc])=>score(rows,name,calc));
 const shared=rows.filter(r=>[r.governor,...r.votes].every(x=>x===1-r.expected)).map(r=>r.id);
 return {rows,scores,shared,last:scores.at(-1)};
}
export function contrast(){
 return pairs.map(({text,bits,team,score:margin,votes},i)=>{
   const b=Uint8Array.from(bits.match(/../g),x=>parseInt(x,16));
   const support=teams.map(t=>sum(Array.from(b.slice(t.start/8,(t.start+t.count)/8),pop)));
   const mask=sum(support.map((n,j)=>+(2*n>teams[j].count)<<j));
   const governor=+(margin>0),screen=+mixed(text),clear=reviewable(text);
   const admit=recommend({mask,team,governor,screen});
   return {id:'P'+String(1+(i>>1)).padStart(2,'0')+(i%2?'b':'a'),text,team,expected:1-i%2,governor,admit,votes,clear,
     yes:sum(support),candidate:appeal(admit,governor,clear,votes)};
 });
}
function label(rows,keys){
 return rows.map((r,i)=>{
   if(keys[i].id!==r.id||![0,1].includes(keys[i].yes))throw Error('Key mismatch');
   return {...r,expected:keys[i].yes};
 });
}
export function report(rows){
 const routes=[...learners,'Four-model panel','Tool supplied'];
 const all=routes.map((name,i)=>{
   const vote=r=>i<4?r.votes[i]:i===4?r.decision:r.tool;
   const exact=r=>vote(r)===r.tool&&(i===4?r.result:solve(r.tool,r.x))===r.answer;
   const fails=rows.filter(r=>!exact(r));
   const count=(r)=>rows.filter(r).length;
   return {name,right:count(exact),total:rows.length,errors:fails.map(r=>r.id),
     byDomain:domains.map((d,j)=>count(r=>r.domain===j&&exact(r))),
     numeric:count(r=>r.tool<12&&exact(r)),unknown:count(r=>r.tool===12&&exact(r)),
     invented:count(r=>r.tool===12&&vote(r)<12),
     wrongNumber:count(r=>vote(r)<12&&!exact(r)),
     defer:count(r=>vote(r)>12)};
 });
 const shared=rows.filter(r=>r.votes.every(v=>v===r.model)&&r.model!==r.tool).map(r=>r.id);
 return {rows,all,shared};
}
export async function analysis(s){
 const rows=s.problems.map((r,i)=>{
   const {tool,domain,id}=answers[i];
   if(r.id!==id||tool<0||tool>12||domain<0||domain>2)throw Error('Unknown case');
   const answer=solve(tool,r.x);
   return {...r,tool,domain,answer,correct:r.decision===tool&&r.result===answer};
 });
 const earlier=(await base()).rows.map((r,i)=>({...r,votes:reviews[i+48],clear:clear[48+i],candidate:appeal(r.admit,r.governor,clear[48+i],reviews[48+i])}));
 const repeat=label(earlier,oldKey),recovered=repeat.filter(r=>r.expected&&!r.admit&&r.candidate).map(r=>r.id);
 const challenge=scored(contrast());
 challenge.pairWins=challenge.rows.filter((r,i,a)=>i%2===0&&r.candidate&&!a[i+1].candidate).length;
 return {tech:report(rows),fresh:scored(label(s.rows,current)),repeat:scored(repeat),challenge,recovered};
}
export function compact(r){
 const {tech,fresh,repeat,challenge,recovered}=r;
 const short=({scores,shared})=>({scores,shared});
 return {technical:tech.all,matchingWrong:tech.shared,primary:short(fresh),prior:short(repeat),recovered,
   challenge:{...short(challenge),pairWins:challenge.pairWins}};
}
