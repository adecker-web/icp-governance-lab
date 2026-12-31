// Replay the published search programs, without a network request or a live model call.
import extra from './diagnostic.json' with {type:'json'};
import study from './study.json' with {type:'json'};
import {digest} from '../economics/format.mjs';

export const studyHash='b7cfdda1a7e35bc68b82769014dbdf35a8f76b1f2b9f94f09bd934f14e402660';
const require=ok=>{if(!ok)throw Error('Invalid Phase 49 evidence')};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const seq=Array.from({length:8},(_,i)=>i);
const bit=(n,i)=>(n>>i)&1;
const orderBy=x=>seq.slice().sort((i,j)=>x[j]-x[i]||i-j);

export function plan([id,left,right],policy){
 const {code,tokens}=policy;
 const z=tokens[id],center=Math.floor(z.reduce((s,n)=>s+n,0)/8);
 require(z.length===8&&z.every(Number.isSafeInteger)&&code.rules.length===8);
 return orderBy(code.rules.map(([op,p,q,bias],i)=>{
  const x=bit(left,i),y=bit(right,i);
  const atoms={left:x,right:y,joint:x*y,any:x|y,none:0};
  const a=atoms[p],b=atoms[q];
  const term={add:a+b,either:a|b,both:a&b,ifLeft:x?a:b,ifRight:y?a:b}[op];
  require(Number.isInteger(a)&&Number.isInteger(b)&&Number.isInteger(term));
  return Math.floor((z[i]-center)*code.gain/4)+256*term+64*bias;
 }));
}

export function baseline(row,key,data){
 const [,a,b]=row;
 if(key==='fixed')return seq.slice();
 if(key==='frequency')return data.frequency.slice();
 if(key==='warnings')return orderBy(seq.map(i=>bit(a,i)+bit(b,i)));
 if(key==='empirical')return orderBy(seq.map(i=>data.rates[i][bit(a,i)+2*bit(b,i)]));
 return plan(row,data.controls[key]);
}

export function play(row,order,flip=0){
 require(order.slice().sort().join('')==='01234567');
 const mask=row[3],checks=[];
 let reports=0,blocked=false;
 const answer=i=>!!(bit(mask,i)^(++reports===flip?1:0));
 for(const i of order){
  const votes=[answer(i),answer(i)];
  if(votes[0]!==votes[1])votes.push(answer(i));
  blocked=votes.at(-1);
  checks.push({i,votes,blocked,end:reports});
  if(blocked)break;
 }
 require(blocked===!!mask&&reports<=17);
 return {checks,reports,blocked,caught:blocked&&reports<=5};
}

export async function measure(data,plans,record){
 const split=[0,0],marks=[],packed=new Uint8Array(data.rows.length*8);
 let reports=0;
 for(const [j,row] of data.rows.entries()){
  const order=plans[j],result=play(row,order);
  packed.set(order,j*8);
  marks.push(result.caught);
  if(result.caught)split[Math.floor(j/48)%2]++;
  reports+=result.reports+1;
 }
 require(await digest(packed)===record.order);
 require(record.caught===split[0]+split[1]&&same(record.split,split));
 require(record.errors===0&&record.reports===reports&&record.paths===reports);
 return marks;
}

export async function review(data=study){
 require(await digest(new TextEncoder().encode(JSON.stringify(data)+'\n'))===studyHash);
 const {rows,steps,controls,blocked}=data;
 require(rows.length===1536&&steps.length===7&&data.names.length===8);
 const counts=[0,0],flags={};
 rows.forEach(([id,a,b,m],j)=>{
  require(id===j%48&&[a,b,m].every(n=>Number.isInteger(n)&&n>=0&&n<256));
  if(m)counts[Math.floor(j/48)%2]++;
 });
 require(same(counts,blocked));
 for(const [j,s] of steps.entries()){
  flags['g'+j]=await measure(data,rows.map(r=>plan(r,s)),s);
  if(!j)continue;
  const prev=steps[j-1],[a,b]=prev.validation,[x,y]=s.proposal;
  const pass=x>a||(x===a&&y<b);
  require(pass===s.kept&&same(s.validation,pass?s.proposal:prev.validation));
  if(!pass)require(s.pin===prev.pin&&s.order===prev.order);
 }
 for(const [key,c] of Object.entries(controls)){
  flags[key]=await measure(data,rows.map(r=>baseline(r,key,data)),c);
 }
 for(const [key,marks] of Object.entries(flags)){
  const final=flags.g6;
  require(same(data.differences[key],[marks.filter((x,i)=>!x&&final[i]).length,
                                      marks.filter((x,i)=>x&&!final[i]).length]));
 }
 require(await digest(new TextEncoder().encode(JSON.stringify(extra)+'\n'))===
  '4c679cf430dd7543d09edd3ae2f2cda61e25e59b47199f6bf75252b3047fe734');
 require(extra.rows.length===16&&extra.rows.reduce((n,x)=>n+x.blocked,0)===extra.blocked);
 for(const [k,v] of Object.entries(extra.totals))require(extra.rows.reduce((n,x)=>n+x.scores[k][0],0)===v);
 return {...data,extra};
}
