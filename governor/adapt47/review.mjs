// Rebuild the domain and replay every binary decision without relying on Python's case counts.
import {digest} from '../economics/format.mjs';
import {measure} from '../curriculum46/review.mjs';
import results from './results.json' with {type:'json'};

export const archive=results;
const pin='53a87d683ab8a8b56dabb3fca91d653320d71e617358617f6606699765787e24';
const key=JSON.stringify,hash=x=>digest(new TextEncoder().encode(key(x)+'\n'));
const require=(ok,msg)=>{if(!ok)throw Error(msg)};
const same=(x,y)=>require(key(x)===key(y),'Reproduction mismatch');
const max=[1,1,6,6,7,7,7];
const range=n=>Array.from({length:n},(_,i)=>i);
export const permits=(r,q)=>r.every((minimum,i)=>minimum<=q[i]);
export const owners=p=>new Set(p.seats.filter(s=>s[3]).map(s=>s[1])).size;

export function domain(){
 const triples=[];
 for(let f=1;f<=7;f++)for(let y=0;y<=7;y++)for(let g=0;g<=Math.min(f,y);g++){
  if((y===0||g>0)&&g+7-y>=f)triples.push([f,y,g]);
 }
 const groups=[range(2),range(2),range(7),range(7),triples];
 const rules=groups.reduce((prefixes,values)=>prefixes.flatMap(p=>values.map(v=>p.concat(v))),[[]]);
 return {rules,groups};
}

function identify(plans,groups,ask){
 return plans.flatMap((root,j)=>{
  let t=root;
  while(t.length===3){
   const q=max.slice();
   if(j===4)q.splice(4,3,...groups[j][t[0]]);
   else q[j]=groups[j][t[0]];
   t=t[ask(q,j)?1:2];
  }
  require(t.length===1&&groups[j][t[0]]!==undefined,'Bad terminal');
  return groups[j][t[0]];
 });
}

export function replay(r,groups,target,seen){
 const monitoring=[],recovery=[];
 for(const q of r.probes){
  const answer=permits(target,q),changed=answer!==permits(r.start,q);
  monitoring.push({q,answer,changed});
  if(changed)break;
 }
 const first=monitoring.at(-1).changed?monitoring.length:0;
 const cache=new Set(monitoring.map(x=>key(x.q)));
 const found=identify(r.plans,groups,(q,j)=>{
  const answer=permits(target,q),id=key(q);
  recovery.push({q,answer,j,reused:cache.has(id)});
  cache.add(id);
  if(seen)seen.add(id);
  return answer;
 });
 same(found,target);
 return {monitoring,recovery,found,first,total:first?cache.size:monitoring.length};
}

function hist(rows,col){
 const counts=new Map();
 for(const row of rows)counts.set(row[col],(counts.get(row[col])||0)+1);
 return [...counts].sort((a,b)=>a[0]-b[0]);
}

export async function review(r=archive){
 require(await hash(r)===pin,'Evidence digest mismatch');
 const {rules,groups}=domain();
 same(r.start,[1,1,5,5,4,5,3]);
 same(groups[4],r.triples);
 same(rules.length,17836);
 same(r.probes,[r.start,...r.start.map((_,i)=>r.start.map((n,j)=>n-Number(i===j)))]);
 const seen=new Set(r.probes.map(q=>key(q))),omitted=Array(8).fill(0);
 const rows=rules.map(t=>{
  const {first,recovery,total}=replay(r,groups,t,seen);
  const differing=r.probes.map((q,i)=>permits(t,q)!==(i===0)?i:-1).filter(i=>i>=0);
  if(differing.length===1)omitted[differing[0]]++;
  require((key(t)===key(r.start))===(first===0),'Undetected change');
  require(recovery.length<=15,'Exceeded recovery budget');
  return [first,recovery.length,total];
 });
 same(await hash(rows),r.records);
 same(hist(rows,0),r.first);
 same(hist(rows,1),r.depth);
 same(hist(rows,2),r.combined);
 same(omitted,r.omitted);
 same(r.rosters.length,seen.size);
 const panels=new Map();
 for(const {x,panel} of r.rosters){
  same(measure(panel),x);
  require(seen.delete(key(x)),'Unverified query');
  panels.set(key(x),panel);
 }
 same(seen.size,0);
 const expanded=p=>permits(r.start,measure(p))&&owners(p)>=4;
 same(r.collision.map(measure),[r.start,r.start]);
 same(r.collision.map(owners),[3,4]);
 same(r.collision.map(expanded),[false,true]);
 same(r.probes.map(q=>expanded(panels.get(key(q)))),r.probes.map(q=>permits(r.start,q)));
 same(r.randomHits.length,256);
 const average=r.randomHits.reduce((sum,v)=>sum+v,0)/r.randomHits.length;
 const longest=rows.findIndex(row=>row[2]===r.combined.at(-1)[0]);
 return {r,groups,rules,panels,average,longest};
}
