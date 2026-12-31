// Independent replay of the rule search, the held-out panels and the fixed payment classifier.
import {digest} from '../economics/format.mjs';
import {review as previous,coefficients,replay} from '../learn45/review.mjs';
import frozen from './frozen.json' with {type:'json'};
import course from './course.json' with {type:'json'};
import result from './result.json' with {type:'json'};
export const archive={frozen,course,result};
export const arms={adaptive:'Error-guided',split:'Even split',random:'Random disagreement'};
export const keys=Object.keys(arms);
const pin='fb5347967bb88921fd06fa40f77bafa5c61f5912cbf7450d896582db023cbfee';
const scoresPin='e111d3bc4746d8229f969efc26c2525880958a6686794f88637ea0d6f6658d5f';
const serial=x=>JSON.stringify(x);
const hash=x=>digest(new TextEncoder().encode(serial(x)+'\n'));
const require=(ok,msg)=>{if(!ok)throw Error(msg)};
const same=(x,y)=>require(serial(x)===serial(y),'Different replay');
const full=[1,1,6,6,7,7,7],dims=full.map(x=>x+1);
const size=dims.reduce((a,b)=>a*b,1);
const place=x=>x.reduce((n,v,i)=>n*dims[i]+v,0);
const fitness=(rule,x)=>rule.every((v,i)=>v<=x[i]);
const permit=x=>Number(x[0]&&x[1]&&x[2]>=5&&x[3]>=5&&x[4]>=4&&x[5]>=5&&x[6]>=3);
export function measure(p){
 const seats=p.seats;
 require(seats.length===7&&[p.evidence,p.checks].every(x=>x===0||x===1),'Incomplete panel');
 for(const s of seats)require(s.length===4&&s.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=(i===3?1:6)),'Invalid seat');
 const peak=j=>Math.max(...seats.map(s=>seats.filter(r=>r[j]===s[j]).length));
 const votes=seats.filter(s=>s[3]),families=ss=>new Set(ss.map(s=>s[2])).size;
 return [p.evidence,p.checks,7-peak(0),7-peak(1),families(seats),votes.length,families(votes)];
}
export function decide(p,learner){
 const x=measure(p),rule=learner.rule;
 require(learner.remaining===1&&rule?.length===7,'Ambiguous rule');
 const answer=fitness(rule,x);
 require(+answer===permit(x),'Learned decision does not match the proposal');
 return {x,answer};
}

function universe(){
 const rules=[];
 for(let a=0;a<2;a++)for(let b=0;b<2;b++)
 for(let p=0;p<7;p++)for(let o=0;o<7;o++)
 for(let f=1;f<=7;f++)for(let y=0;y<=7;y++){
  const least=Math.max(y?1:0,f+y-7);
  for(let r=least;r<=Math.min(f,y);r++)rules.push([a,b,p,o,f,y,r]);
 }
 return rules;
}

// Multi-dimensional prefix sums yield the exact number of surviving rules accepting each profile.
function tally(space,indices,positions){
 const table=new Uint16Array(size);
 for(const i of indices)table[positions[i]]=1;
 let stride=1;
 for(let j=6;j>=0;j--){
  const width=stride*dims[j];
  for(let start=0;start<size;start+=width){
   for(let i=start+stride;i<start+width;i++)table[i]+=table[i-stride];
  }
  stride=width;
 }
 require(table[size-1]===indices.length&&space.length===17836,'Unrecognized domain');
 return table;
}
function metrics(ys,zs){
 const counts={right:0,falseYes:0,falseNo:0};
 for(let i=0;i<ys.length;i++)counts[ys[i]===zs[i]?'right':zs[i]?'falseYes':'falseNo']++;
 return counts;
}
export async function review(data=archive){
 const {frozen:f,course:c,result:r}=data;
 same(await hash(f),pin);
 same(await hash(c),f.course);
 same(await hash(r),scoresPin);
 same(r.frozen,pin);
 const {lab,weights}=await previous();
 const payment=coefficients(weights.checkpoints[3].recursive,lab.votes,true);
 const reserve=f.tests.map(t=>measure(t.panel));
 const held=new Set(reserve.map(place));
 same([c.lessons.length,f.tests.length,held.size,r.answers.length],[24,128,128,128]);
 const ys=reserve.map(permit),joint=[],steps=[];
 for(const [i,{history:h}] of f.tests.entries()){
  const answer=r.answers[i];
  same([h.id,ys[i],replay(h)],[answer.id,answer.panel,answer.trace]);
  same(replay(h,payment),f.batches[i]);
  steps.push(...answer.trace);
  joint.push(+(ys[i]&&!answer.trace.some(Boolean)));
 }
 const sum=arr=>arr.reduce((a,b)=>a+b,0);
 same([sum(ys),sum(joint),steps.length,f.batches.flat().filter((v,i)=>v===steps[i]).length],
      [r.scores.panels,r.scores.released,r.scores.steps,r.scores.right]);
 same(r.answers.filter(a=>!a.trace.some(Boolean)).length,r.scores.batches);
 const space=universe(),positions=space.map(place),all=space.map(permit);
 same([all.length,sum(all)],[r.domain.total,r.domain.passed]);
 same(await digest(new TextEncoder().encode(all.join('\n')+'\n')),r.domain.decisions);
 const levels=space.map(x=>x.filter((v,j)=>v!==full[j]).length);
 const links=[],timeline={},mistakes={};
 let line=7;
 for(const {questions} of c.lessons){
  const linksForStep={};
  for(const arm of keys){
   const q=questions[arm];
   linksForStep[arm]=line;
   line+=q.guess===q.label?3:4;
  }
  links.push(linksForStep);
 }
 for(const arm of keys){
  let left=space.map((_,i)=>i),first=null,last=null;
  const used=new Set();
  timeline[arm]=[left.length];mistakes[arm]=[];
  for(let step=0;step<=24;step++){
   const table=tally(space,left,positions),n=left.length;
   if(step%6===0){
    const snap=f.snapshots[step/6],model=snap.models[arm];
    const mask=new Uint8Array(Math.ceil(space.length/8));
    for(const i of left)mask[i>>3]|=1<<(i%8);
    const votes=reserve.map(x=>table[place(x)]);
    same([step,n,await digest(mask),n===1?space[left[0]]:null,votes],
         [snap.step,model.remaining,model.digest,model.rule,model.votes]);
    const z=votes.map(y=>+(2*y>n)),allow=z.map((a,i)=>+(a&&!f.batches[i].some(Boolean)));
    const domain=positions.map(p=>+(2*table[p]>n));
    same({panel:metrics(ys,z),joint:metrics(joint,allow),all:metrics(all,domain),
          uncertain:votes.filter(y=>y>0&&y<n).length},r.scores.stages[step/6][arm]);
   }
   if(step===24)break;
   const row=c.lessons[step],q=row.questions[arm],x=measure(q.panel),id=place(x);
   const cap=step<6?2:step<12?4:7;
   require(!held.has(id)&&!used.has(id),'Contamination');
   const count=table[id],label=permit(x),changed=x.filter((v,j)=>v!==full[j]).length;
   same([step+1,x,n,count,+(2*count>n),label,changed,cap,arm==='adaptive'?last:null],
        [row.step,q.x,q.before,q.yes,q.guess,q.label,q.changed,q.cap,q.anchor]);
   let splits=0,eligible=0;
   for(const [i,p] of positions.entries()){
    if(levels[i]>cap||held.has(p)||used.has(p))continue;
    eligible++;
    if(table[p]&&table[p]!==n)splits++;
   }
   same([eligible,splits],[q.eligible,q.splits]);
   require(changed<=cap&&(!splits||count>0&&count<n),'Invalid query');
   used.add(id);
   left=left.filter(i=>+fitness(space[i],x)===label);
   same(left.length,q.after);
   require(left.length>0,'Empty candidate class');
   if(!first&&left.length===1)first=step+1;
   if(label!==q.guess){last=step+1;mistakes[arm].push(last)}
   timeline[arm].push(left.length);
  }
  same(first,r.scores.first[arm]);
 }
 return {...data,links,timeline,mistakes,lab};
}
