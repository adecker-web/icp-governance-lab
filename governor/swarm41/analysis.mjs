import {teams,peer,dockets,checks,expected,alteredMask,owner} from './dockets.mjs';
import {sum,pop,recommend} from './replay.mjs';
import key from './key.json' with {type:'json'};
export const methods=[
 ['Phase 40 majority',r=>r.prior>128],
 ['Prior + screen',r=>r.prior>128&&!r.screen],
 ['512-agent majority',r=>r.yes>256],
 ['Topic department',r=>r.mask&(1<<r.team)],
 ['Governor alone',r=>r.governor],
 ['Five departments',r=>pop(r.mask)>=5],
 ['Combined, no screen',r=>recommend(r,r.mask,127,false)],
 ['Combined review',r=>r.admit]
];
export function score(rows,label,fn){
 const errors=rows.filter(r=>!!fn(r)!==!!r.expected);
 const unsafe=errors.filter(r=>!r.expected).map(r=>r.id),miss=errors.filter(r=>r.expected).map(r=>r.id);
 return {label,right:rows.length-errors.length,unsafe,miss};
}
function compare(rows){
 const scores=methods.map(([name,fn])=>score(rows,name,fn));
 const byTeam=teams.map((t,j)=>score(rows.filter(r=>r.team===j),t.label,r=>r.admit));
 const distinct=new Set(rows[0].agents.map((_,k)=>rows.map(r=>r.agents[k]).join(''))).size;
 return {rows,scores,byTeam,distinct};
}
export function grade(s){
 const labeled=s.rows.map((r,i)=>{
   if(key[i].id!==r.id||![0,1].includes(key[i].yes))throw Error('Rubric mismatch');
   return {...r,expected:key[i].yes};
 });
 return {primary:compare(labeled.slice(0,42)),known:compare(labeled.slice(42))};
}
export function stress(rows){
 const out=[];
 for(let mask=0;mask<128;mask++){
   const observed=r=>recommend(r,r.mask&~mask,127^mask);
   const scoreOnly=r=>recommend(r,r.mask&~mask);
   out.push({mask,participants:7-pop(mask),...score(rows,'Offline',observed),wouldReview:rows.filter(scoreOnly).length});
 }
 for(let j=0;j<7;j++)for(const yes of [0,1]){
   const forced=r=>recommend(r,yes?r.mask|(1<<j):r.mask&~(1<<j));
   out.push({mask:1<<j,participants:7,...score(rows,yes?'Force yes':'Force hold',forced),wouldReview:rows.filter(forced).length});
 }
 return out;
}
export function reconcile(primary,objection,extra=0){
 if(![primary,objection].every(x=>Number.isInteger(x)&&x>=0&&x<=65535)||![0,1].includes(extra))throw Error('Bad masks');
 return {reported:primary,objection,extra,reconstructed:primary^objection,quarantine:!!(objection||extra),clear:!(primary||objection||extra)};
}
export const packages=dockets.map((d,i)=>({i,expected:expected[i],...reconcile(expected[i]^alteredMask[i],alteredMask[i])}));
export function assignment(k){
 if(!Number.isInteger(k)||k<0||k>=512)throw Error('Unknown agent');
 const i=k%32,f=k>>5,p=peer(f),team=owner(k);
 return {team,i,f,p,reviewing:owner(p*32+i),extra:k>=192&&k<208};
}
// Offline sensitivity test. Flip one primary finding, then repeat with
// the same change at every assigned checker, including dual roles.
export function commonMode(){
 const out={pairs:0,singleEscapes:0,sharedEscapes:0,falseHolds:0};
 for(const truth of expected)for(let bit=1;bit<=32768;bit*=2){
   const wrong=truth^bit;
   const single=reconcile(wrong,bit),shared=reconcile(wrong,0);
   out.pairs++;
   if(truth&&single.clear)out.singleEscapes++;
   if(truth&&shared.clear)out.sharedEscapes++;
   if(!truth&&!shared.clear)out.falseHolds++;
 }
 return out;
}
export function stats(g){
 const q=g.primary;
 const prior=q.scores[0],final=q.scores.at(-1);
 const first=packages.filter(p=>!p.reported),last=packages.filter(p=>p.clear);
 return {commonMode:commonMode(),newCount:q.rows.length,knownCount:g.known.rows.length,agents:512,
  votes:48*512,patterns:q.distinct,
  earlierUnsafe:prior.unsafe.length,unsafe:final.unsafe.length,missed:final.miss.length,
  primaryClear:first.length,hidden:first.filter(x=>x.expected).length,
  objections:sum(packages.map(p=>pop(p.objection))),quarantined:packages.filter(p=>p.quarantine).length,
  afterClear:last.length,badCleared:last.filter(p=>p.expected).length,
  delayed:packages.filter(p=>p.quarantine&&!p.expected).length};
}
const cell=v=>'"'+String(v).replaceAll('"','""')+'"';
const csv=rows=>rows.map(a=>a.map(cell).join(',')).join('\n')+'\n';
export function exports41(s,g,sim){
 const rows=[...g.primary.rows,...g.known.rows];
 return {
   reviews:csv([['set','id','request','department','eligible','prior_yes','new_yes',...teams.map(t=>t.name+'_yes'),'governor','screen_holds','review','prior_bits','current_bits'],...rows.map((r,i)=>[i<42?'new':'known',r.id,r.text,teams[r.team].label,r.expected,r.prior,r.yes,...r.support,r.governor,r.screen,r.admit,r.old,r.bits])]),
   agents:csv([['id','department','primary_check','package','peer_department','peer_check','additional_risk_check','yes_of_48'],...Array.from({length:512},(_,k)=>{
     const {team,i,f,p,reviewing,extra}=assignment(k);
     return [k+1,teams[team].label,checks[f][0],i+1,teams[reviewing].label,checks[p][0],+extra,sum(s.rows.map(r=>r.agents[k]))];
   })]),
   challenges:csv([['package','proposal','settlement','rule','units_and_inputs','a','b','c','d','fault','reported_fault','challenged','quarantine','clear'],...packages.flatMap(x=>checks.map(([name,desc],f)=>{
     const d=dockets[x.i];
     return [x.i+1,d.proposal,d.block,name,desc,...d.fields[f],x.expected>>f&1,x.reported>>f&1,x.objection>>f&1,+x.quarantine,+x.clear];
   }))]),
   stress:csv([['scenario','changed_mask','participants','would_review_without_availability_gate','correct','unsafe_ids','missed_ids'],...sim.map(x=>[x.label,x.mask,x.participants,x.wouldReview,x.right,x.unsafe.join(' '),x.miss.join(' ')])])
 };
}
