// One authenticated pre-handover entitlement. No votes, transfers or live instructions.
export const fields=['grant permission','forbid payment','require payment','waive the duty'];
export const meanings=['Permit','Forbid','Require','Waive duty','If','Unless'];
export const situations=['Neither fact','Audit only','Notice only','Both facts'];
export const predicates=[
 'the audit passed','the notice arrived','the audit did not pass','the notice did not arrive',
 'the audit passed and the notice arrived','the audit passed or the notice arrived',
 'the audit did not pass and the notice arrived','the audit passed or the notice did not arrive'
];
const patterns=[10,12,5,3,8,14,4,11];
const effects=[1,2,5,8];
const isIndex=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
export const clash=m=>((m&3)===3||(m&12)===12);
export function result(m){
 if(!isIndex(m,16))return 'Defer';
 if(clash(m))return 'Conflict';
 if(m&2)return 'Forbid';
 if(m&4)return 'Require';
 if(m&1)return 'Permit';
 return m&8?'Waive only':'Silent';
}
export const authorizes=m=>['Permit','Require'].includes(result(m));
export const cell=(table,w)=>isIndex(table,65536)&&isIndex(w,4)?(table>>>(4*w))&15:null;
export function sentence(v,link=null,p=null){
 return `After handover, ${v} settlement${link===null?'':' '+link+' '+predicates[p]}.`;
}
export function parse(text,rank){
 if(typeof text!=='string'||!/^[A-Za-z ,.\n]+$/.test(text)||text.length>600)return null;
 const clauses=[];
 for(const line of text.toLowerCase().split('\n')){
  const m=/^after handover, ([a-z]+(?: [a-z]+)*) settlement(?: ([a-z]+(?: [a-z]+)*))?\.$/.exec(line);
  if(!m||clauses.length===2)return null;
  const v=m[1];
  if(!isIndex(rank(v)?.[0],4))return null;
  if(!m[2]){clauses.push({v,link:null,p:null});continue;}
  const tails=[];
  for(const [p,s] of predicates.entries())if(m[2].endsWith(' '+s)){
   const link=m[2].slice(0,-1-s.length);
   if([4,5].includes(rank(link)?.[0]))tails.push({v,link,p});
  }
  if(tails.length!==1)return null;
  clauses.push(tails[0]);
 }
 return clauses;
}
// A restricted structural control. A negated permission is a ban in this
// instruction language. Withdrawing a mandate only waives the duty.
// Never turn a negated ban into a new permission by this transformation.
export function command(v,rank,scope){
 const raw=rank(v)?.[0];
 if(!isIndex(raw,4))return null;
 if(scope)for(const prefix of ['do not ever ','under no circumstances ','do not ','never ']){
  if(!v.startsWith(prefix))continue;
  const root=rank(v.slice(prefix.length))?.[0];
  if(root===0)return 1;
  if(root===2)return 3;
  break;
 }
 return raw;
}
function reduce(clauses,read){
 let table=0;
 for(const {v,link,p} of clauses){
  const op=read(v),rel=link===null?null:read(link);
  if(!isIndex(op,4)||link!==null&&(![4,5].includes(rel)||!isIndex(p,8)))return null;
  const active=link===null?15:patterns[p]^(rel===4?0:15);
  for(let w=0;w<4;w++)if(active>>w&1)table|=effects[op]<<(4*w);
 }
 return table;
}
export function compile(clauses,rank,scope=true){
 if(!clauses?.length)return null;
 return reduce(clauses,s=>rank(s)?.[0]>=4?rank(s)[0]:command(s,rank,scope));
}
export function alternatives(clauses){
 if(!clauses?.length)return [];
 const types=new Map();
 for(const {v,link} of clauses){
  types.set(v,[0,1,2,3]);
  if(link!==null)types.set(link,[4,5]);
 }
 // Repeated phrases take a single reading across the draft.
 const pairs=[...types],choice=new Map(),tables=new Set();
 function visit(i){
  if(i===pairs.length){tables.add(reduce(clauses,s=>choice.get(s)));return;}
  const [s,domain]=pairs[i];
  for(const k of domain){choice.set(s,k);visit(i+1);}
 }
 visit(0);return [...tables].sort((a,b)=>a-b);
}
export function difference(a,b){
 if(a===b)return null;
 for(let i=0;i<16;i++)if(((a^b)>>>i)&1)return {world:i>>2,field:i%4,first:!!(a>>i&1),second:!!(b>>i&1)};
 return null;
}
export function ranker(arm){
 return s=>Object.hasOwn(arm,s)?arm[s]:null;
}
