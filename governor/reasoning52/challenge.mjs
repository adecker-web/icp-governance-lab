// Every submitted card comes with a toy register of two possible values per slot.
// Only the claimed side of the certificate is being attested. This exercise does
// not identify an unknown state, source or latent relationship on the ledger.
import {resolve} from './oracle.mjs';
const need=b=>{if(!b)throw Error('Invalid evidence certificate')};
const sum=a=>a.reduce((s,x)=>s+x,0);
export const diff=(counts,mask)=>counts.reduce((d,n,i)=>d+((mask>>i)&1)*n,0);
export const bit=(i,k)=>(i>>k)&1;
export function pairs(group,j){
 const r=group[j],t=r.topic;
 const v=group[0].x,w=group[1].x;
 const change=v.findIndex((z,k)=>z!==w[k]);
 need(change>=0);
 // The declared alternatives are public. One choice recovers the matched
 // counterexample. A different slot can lack documentary evidence.
 const alt=r.x.map((z,k)=>z===null?v[k]:z+1+(k%3));
 if(j!==2){
  alt[change]=j===1?v[change]:w[change];
  alt[(change+1)%v.length]=null;
 }
 const input=m=>r.x.map((z,k)=>bit(m,k)?alt[k]:z);
 const masks=Array.from({length:1<<r.x.length},(_,i)=>i);
 const goals=masks.map(m=>resolve(t,input(m)));
 need(goals[0]===r.goal);
 const rivals=masks.filter(m=>goals[m]!==goals[0]);
 need(rivals.length>0);
 return {alt,input,goals,rivals};
}

const banks=new Map();
function candidates(n){
 if(!banks.has(n)){
  const sets=Array.from({length:4**n},(_,m)=>Array.from({length:n},(_,k)=>(m>>(2*k))&3));
  banks.set(n,sets.sort((a,b)=>sum(a)-sum(b)));
 }
 return banks.get(n);
}
const memo=new Map();
export function shortest(n,rivals){
 // Drop supersets only. Covering a subset also covers all its supersets.
 const minimal=rivals.filter(m=>!rivals.some(k=>k!==m&&(k&m)===k));
 const key=n+'|'+minimal.join('.');
 if(!memo.has(key)){
  const plans=candidates(n);
  const index=plans.findIndex(p=>minimal.every(m=>diff(p,m)>=3));
  need(index>=0);
  memo.set(key,plans[index]);
 }
 return [...memo.get(key)];
}

export function witness(plan,rivals){
 // Remove one check. Minimality ensures some different outcome is now at
 // distance two, so a one-bit error can produce the same reply in either world.
 const slots=plan.flatMap((n,k)=>Array(n).fill(k)),drop=slots.pop();
 const cut=plan.slice();cut[drop]--;
 const m=rivals.find(m=>diff(cut,m)===2);
 need(m!==undefined);
 const alt=slots.map(k=>bit(m,k));
 const ambiguous=Array(slots.length).fill(0);
 ambiguous[alt.indexOf(1)]=1;
 need(sum(ambiguous)===1&&alt.filter((v,i)=>ambiguous[i]!==v).length===1);
 return {drop,slots,m,alt,ambiguous};
}

export function verify(groups){
 const costs=[],plans=[],histogram=Array(22).fill(0);
 const summary={worlds:0,transcripts:0,rivalTranscripts:0,falseAccepts:0,
   exactTranscripts:0,falseRejects:0,sameVerdictAbstentions:0,total:0,triples:0,readAll:0,shorter:0};
 for(const group of groups)for(const r of group){
  const {goals,rivals}=pairs(group,r.variant);
  const plan=shortest(r.x.length,rivals);
  const slots=plan.flatMap((n,k)=>Array(n).fill(k));
  const length=slots.length;
  witness(plan,rivals);
  need(rivals.every(m=>diff(plan,m)>=3));
  summary.total+=length;summary.triples+=3*r.x.length;summary.readAll+=2*r.x.length+1;
  summary.shorter+=length<3*r.x.length;
  plans.push(plan);costs.push(length);histogram[length]++;
  for(let m=0;m<goals.length;m++){
   const answers=slots.map(k=>bit(m,k));
   summary.worlds++;
   for(let flip=-1;flip<length;flip++){
    let count=0;
    for(let j=0;j<length;j++)count+=answers[j]^Number(flip===j);
    // A yes certifies the submitted verdict. A no always requests more evidence.
    const certified=count<=1;
    summary.transcripts++;
    if(goals[m]!==r.goal){summary.rivalTranscripts++;summary.falseAccepts+=certified}
    else if(!m){summary.exactTranscripts++;summary.falseRejects+=!certified}
    else summary.sameVerdictAbstentions+=!certified;
   }
  }
 }
 need(!summary.falseAccepts&&!summary.falseRejects);
 return {summary,histogram,plans,maximum:Math.max(...costs)};
}
export function organize(cards){
 const groups=Array.from({length:250},()=>Array(4));
 for(const r of cards){
  const x=r.text.split(' | ')[1].split(' ').map(v=>v==='?'?null:Number(v));
  groups[r.group][r.variant]={...r,x};
 }
 return groups;
}

if(typeof process!=='undefined'&&process.argv?.[1]?.replaceAll('\\','/').endsWith('/reasoning52/challenge.mjs')){
 const {readFileSync:read,writeFileSync:write,existsSync}=process.getBuiltinModule('node:fs');
 const groups=organize(JSON.parse(read('build/52/cards.json')));
 const check=verify(groups);
 const result=JSON.stringify(check)+'\n';
 if(existsSync('reasoning52/challenge.json'))need(result===read('reasoning52/challenge.json','utf8'));
 write('build/52/challenge.json',result);
 console.log(check.summary,check.histogram);
}
