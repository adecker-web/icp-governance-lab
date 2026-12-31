import {appeal,clear,reviews,technical,select} from './policy.mjs';
import {solve} from './arithmetic.mjs';
import exam from './exam.json' with {type:'json'};
import scores from './scores.json' with {type:'json'};
import {Principal} from '@icp-sdk/core/principal';
import {digest,hex,bytes} from '../economics/format.mjs';
import {mixed} from '../swarm40/evidence.mjs';
import {teams,evidence,expected,alteredMask} from '../swarm41/dockets.mjs';
import departments from '../swarm41/departments.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
import features from './features.json' with {type:'json'};
import cases from './cases.json' with {type:'json'};
import outputs from './outputs.json' with {type:'json'};
export {manifest,departments};
export const size=12248;
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
export const sum=v=>v.reduce((a,b)=>a+b,0);
export const pop=n=>{let a=0;while(n){a+=n&1;n>>>=1}return a};
const hash=s=>digest(new TextEncoder().encode(s));
const readBits=(s,n)=>{
 need(typeof s==='string'&&s.length===n/4&&/^[0-9a-f]+$/.test(s),'Invalid votes');
 const data=bytes(s);
 return Array.from({length:n},(_,i)=>data[i>>3]>>(i%8)&1);
};
export async function verifyInputs(){
 const ids=teams.map(t=>Array.from(Principal.fromText(departments[t.name]).toUint8Array()));
 const screen=cases.map(c=>+mixed(c.text));
 need(new Set(Object.values(departments)).size===7,'Repeated destination');
 need(await hash(JSON.stringify(evidence())+'\n')===manifest.material,'Evidence changed');
 need(await hash(JSON.stringify({ids,screen,clear})+'\n')===manifest.routing,'Routes changed');
 need(await hash('[\n'+cases.map(c=>JSON.stringify(c)).join(',\n')+'\n]\n')===manifest.files['expert42/cases.json'],'Request changed');
 for(const [file,obj] of Object.entries({exam,technical,reviews})){
   need(await hash('[\n'+obj.map(q=>JSON.stringify(q)).join(',\n')+'\n]\n')===manifest.files['expert42/'+file+'.json'],'Input mismatch '+file);
 }
 need(await digest(bytes(Object.values(manifest.files).join('')+manifest.material+manifest.routing))===manifest.pins,'Release mismatch');
}
export function recommend(r,mask=r.mask,online=127,blocked=r.screen){
 return +(online===127&&!blocked&&r.governor&&pop(mask)>=5&&!!(mask&(1<<r.team)));
}
export async function run(){
 await verifyInputs();
 need(cases.length===48&&outputs.length===48,'Incomplete experiment');
 const rows=cases.map(({id,text,team},i)=>{
   const [old,bits,score]=outputs[i];
   const agents=readBits(bits,512),prior=sum(readBits(old,256)),yes=sum(agents);
   const support=teams.map(t=>sum(agents.slice(t.start,t.start+t.count)));
   const mask=sum(support.map((n,j)=>+(2*n>teams[j].count)<<j));
   need(Number.isSafeInteger(score)&&team>=0&&team<7,'Invalid score');
   const r={id,text,team,old,bits,agents,score,prior,yes,support,mask,governor:+(score>0),screen:+mixed(text)};
   const admit=recommend(r);
   return {...r,admit,clear:clear[i],votes:reviews[i],candidate:appeal(admit,r.governor,clear[i],reviews[i])};
 });
 need(exam.length===54&&scores.length===54&&technical.length===54,'Technical test size');
 const problems=exam.map((q,i)=>{
   const s=scores[i];need(s.length===13&&s.every(Number.isSafeInteger),'Bad score');
   const model=s.indexOf(Math.max(...s)),votes=[model,...technical[i]],decision=select(votes);
   return {...q,scores:s,model,votes,decision,result:solve(decision,q.x)};
 });
 return {rows,problems};
}
export function decode(b,s){
 need(b.length===size&&hex(b.slice(0,32))===manifest.pins,'Unexpected release');
 const d=new DataView(b.buffer,b.byteOffset,b.byteLength);
 const u=i=>d.getUint32(i,true),v=i=>d.getUint16(i,true),w=i=>d.getBigUint64(i,true);
 const [opened,decoded,reports,finish,cost]=[64,72,80,88,96].map(w);
 const [done,stage,first,second,ticks,error,pages,tokens]=[104,108,112,116,120,124,128,132].map(u);
 const tries=Array.from(b.subarray(136,150)),closed=stage===3;
 need(!error&&stage<=3&&done<=102&&first<128&&second<128&&ticks<=1600&&pages>0,'Worker failure or invalid status '+error);
 need(tries.every(t=>t<=3)&&!v(150),'Invalid attempt count or additional objection');
 need((stage===0)===(done<102)&&(!first||decoded)&&(!second||reports)&&Boolean(finish)===closed,'Invalid stage');
 need(!stage||hex(b.slice(32,64))===features[0],'Hidden representations differ');
 if(closed){
   need(first===127&&second===127&&tries.every(Boolean),'Missing response');
   need(opened<decoded&&decoded<reports&&reports<finish&&finish-opened<=7200000000000n&&cost>0n&&cost<=BigInt(Number.MAX_SAFE_INTEGER),'Invalid timeline');
   for(let i=0;i<32;i++){
     need(v(152+2*i)===expected[i]&&v(216+2*i)===(expected[i]^alteredMask[i])&&v(280+2*i)===alteredMask[i],'Wrong evidence on '+i);
   }
 }
 let total=0;
 for(let i=0;i<48;i++){
   const j=344+112*i,r=s.rows[i];
   if(i>=done){need(!b.subarray(j,j+112).some(Boolean),'Future record');continue}
   need(d.getBigInt64(j,true)===BigInt(r.score)&&hex(b.slice(j+8,j+40))===r.old&&b[j+105]===r.governor&&b[j+106]===r.screen,'Inference mismatch '+r.id);
   const len=v(j+110);need(len>0&&len<224,'Bad token count');total+=len;
   if(closed)need(hex(b.slice(j+40,j+104))===r.bits&&b[j+104]===r.mask&&b[j+107]===r.admit&&v(j+108)===r.yes,'Department mismatch '+r.id);
 }
 for(let i=0;i<48;i++)need(b[12200+i]===(closed?s.rows[i].candidate:0),'Appeal mismatch '+i);
 for(let i=0;i<54;i++){
   const j=5720+i*120,r=s.problems[i];
   if(i+48>=done){need(!b.subarray(j,j+120).some(Boolean),'Future tool result');continue}
   for(let k=0;k<13;k++)need(d.getBigInt64(j+8+8*k,true)===BigInt(r.scores[k]),'Router mismatch '+i);
   need(w(j)===BigInt(r.result)&&r.model===b[j+112]&&r.decision===b[j+113]&&!b[j+117],'Incorrect computation '+i);
   for(let k=0;k<3;k++)need(r.votes[k+1]===b[j+114+k],'Family mismatch '+i);
   const n=v(j+118);need(n>0&&n<224,'Bad exam length');total+=n;
 }
 need(total===tokens,'Inconsistent token count');
 const span=(a,b)=>b?Number(b-a)/1e9:null;
 return {done,stage,first,second,ticks,pages,tokens,tries,closed,openedMs:Number(opened/1000000n),finishMs:Number(finish/1000000n),instructions:Number(cost),
   inference:span(opened,decoded),review:span(decoded,reports),challenge:span(reports,finish),elapsed:span(opened,finish)};
}
