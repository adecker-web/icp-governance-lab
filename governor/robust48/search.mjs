import {domain,permits} from '../adapt47/review.mjs'
export const {rules,groups}=domain();
const full=rules.at(-1)
export const root=()=>[rules.map((_,i)=>i),[]];
const codes=new Map(rules.map((x,i)=>[String(x),i]))
const pool=[];
for(let j=0;j<5;j++)for(const v of groups[j].slice(0,-1)){
 const q=full.slice();q.splice(j,j===4?3:1,...[v].flat())
 pool.push(codes.get(String(q)))
}
let tables;
const y=(x,q)=>{const t=rules[x],v=rules[q];return +(t[0]<=v[0]&&t[1]<=v[1]&&t[2]<=v[2]&&t[3]<=v[3]&&t[4]<=v[4]&&t[5]<=v[5]&&t[6]<=v[6])}
// A rule without a mismatch (A) can still emit r+1 transcripts.
// A rule with one mismatch (B) can only follow its truthful path.
// For odd |A|, even an optimal split has imbalance at least r-1-|B|.
const weight=(a,b,r)=>a*(r+1)+b
export const okay=(a,b,r)=>a+b<=1||(r>0&&weight(a,b,r)+(a%2?Math.max(0,r-1-b):0)<=(1<<r))
// For small states deduplicate equivalent splits by a 29-bit mask.
// For large states scan one-coordinate probes, then compare two probes.
function pop(x){x=x-((x>>>1)&0x55555555);x=(x&0x33333333)+((x>>>2)&0x33333333);return (((x+(x>>>4))&0x0f0f0f0f)*0x01010101)>>>24}
// Return a short list of promising splits. Failure here would be inconclusive.
export function proposals(A,B,r){
 if(r===19)return [{q:pool[0],k:pool[1]}];
 tables??=pool.map(id=>Uint8Array.from(rules,t=>permits(t,rules[id])));
 const a=A.length,b=B.length,N=a+b,opts=[],list=A.concat(B);
 const used=new Set(),bases=[],am=(1<<a)-1, mask=(1<<N)-1
 function add(u,v,q,k){
  if(!okay(u,a-u+v,r-1)||!okay(a-u,u+b-v,r-1))return
  const d=Math.abs((2*u-a)*(r-1)+2*v-b)
  opts.push({q,k,d:d*100+Math.abs(a-2*u)+(k===-1?0: N>29?1:20)})
 }
 if(N>29){
  for(let j=0;j<pool.length;j++){
   let tab=tables[j],u=0,v=0
   for(let i of A)u+=tab[i]
   for(let i of B)v+=tab[i]
   if(u+v&&u+v<N)add(u,v,pool[j],-1)
  }
  if(r<=12||opts.length===0){
    let tau=2*weight(a,b,r)/100;
    let best=Math.min(...opts.map(p=>p.d/100))
    if(best>tau||opts.length===0)outer:for(let j=0;j<pool.length;j++)for(let z=0;z<j;z++){
      const t=tables[j],w=tables[z]
      let u=0,v=0
      for(const i of A)u+=t[i]^w[i]
      for(const i of B)v+=t[i]^w[i]
      const d=Math.abs((2*u-a)*(r-1)+2*v-b)
      if(d>=best||u+v===0||u+v===N)continue
      add(u,v,pool[j],pool[z]);best=d
      if(d<=tau&&opts.length)break outer
    }
  }
 }else{
  function put(m,q,k=-1){
    if(m===0||m===mask||used.has(m)||used.has(m^mask))return
    used.add(m)
    if(k===-1)bases.push([m,q])
    add(pop(m&am),pop(m&~am),q,k)
  }
  for(const q of list){
   let m=0
   for(let i=0;i<N;i++)m|=y(list[i],q)<<i
   put(m,q)
  }
  for(let j=0;j<pool.length;j++){
   let m=0
   const t=tables[j]
   for(let i=0;i<N;i++)m|=t[list[i]]<<i
   put(m,pool[j])
  }
  if(bases.length>1){
   for(let i=0;i<bases.length;i++)for(let j=0;j<i;j++)
    put(bases[i][0]^bases[j][0],bases[i][1],bases[j][1])
  }
 }
 opts.sort((a,b)=>a.d-b.d)
 return opts
}
// One comparison returns a single bit. The component votes are never observed.
export function fork(A,B,{q,k}){
 const u=[[],[]],v=[[],[]]
 const ans=t=>y(t,q)^(k===-1?0:y(t,k));
 for(const t of A)u[ans(t)].push(t)
 for(const t of B)v[ans(t)].push(t)
 return [[u[0],u[1].concat(v[0])],[u[1],u[0].concat(v[1])]]
}

export function question(A,B,r,node,overrides){
 return overrides.get(node)??proposals(A,B,r)[0];
}
