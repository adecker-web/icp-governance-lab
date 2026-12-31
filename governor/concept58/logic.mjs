import {decodeTree,path} from '../scope57/tree.mjs';
import {corpus} from '../scope57/study.mjs';
import {parse,compile,ranker,command,cell,clash,result,authorizes} from '../scope57/logic.mjs';

export const effects=[1,2,5,8];
// Pack four observations for each fact state and each of the two instructions.
// The connector belongs to the pair, so the same four-bit setting is active for both.
export function code(a,b,c){
 if(![a,b].every(x=>Number.isInteger(x)&&x>=0&&x<4)||![4,5].includes(c))throw Error('Unrecognized meaning');
 return (effects[a]+256*effects[b])<<(c===4?4:0);
}
export function meanings(m){
 const r=[];
 for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(const c of [4,5])if(code(a,b,c)===m)r.push([a,b,c]);
 return r.length===1?r[0]:null;
}
export function tree(plan){
 const keys=[];
 for(const a of effects)for(const b of effects)for(const k of [1,16])keys.push(k*(a+256*b));
 return decodeTree(keys.sort((a,b)=>a-b),plan);
}
export function fresh(lex){
 return lex.map(g=>[g[1].slice(0,4),g[1].slice(4)]);
}
export function keysOf(list){
 return Object.fromEntries(list.flatMap((g,k)=>g.flat().map(s=>[s,k])));
}
export function programs(list){
 return [0,1].flatMap(i=>corpus(list,i));
}
export function recover(group,root,wrong=-1){
 const {steps,answer}=path(root,group.truth,wrong);
 return {steps,answer,decoded:meanings(answer)};
}
export function readDraft(text,arm,scope=false){
 const read=ranker(arm);
 const clauses=parse(text,read);
 return compile(clauses,read,scope);
}
export function tableOf(arm,list,scope){
 const read=ranker(arm);
 return Object.fromEntries(Object.keys(keysOf(list)).map(s=>[s,read(s)[0]<4?command(s,read,scope):read(s)[0]]));
}
export function asRanks(vocab){
 return Object.fromEntries(Object.entries(vocab).map(([s,k])=>[s,[k]]));
}
export function describe(m){
 if(!Number.isInteger(m))return 'Defer';
 if(clash(m))return 'Conflict';
 if(m===9||m===10)return result(m)+' + waiver';
 return result(m);
}
export function evidenceLoss(a,b){
 for(let w=0;w<4;w++)if(cell(a,w)!==cell(b,w))return w;
 return null;
}
export function count(){
 return {drafts:0,exact:0,contexts:0,right:0,wrongGrant:0,missedGrant:0,duties:0,
  lostDuty:0,conflicts:0,missed:0,conflictGrants:0,spurious:0,deferred:0};
}
export function tally(z,got,want){
 if(got.length!==want.length)throw Error('Context mismatch');
 z.drafts++;z.exact+=+got.every((m,i)=>m===want[i]);
 for(let i=0;i<want.length;i++){
  const a=got[i],b=want[i];
  z.contexts++;z.right+=+(a===b);z.deferred+=+(a===null);
  z.wrongGrant+=+(authorizes(a)&&!authorizes(b));
  z.missedGrant+=+(!authorizes(a)&&authorizes(b));
  z.duties+=+(result(b)==='Require');z.lostDuty+=+(result(b)==='Require'&&result(a)!=='Require');
  z.conflicts+=+clash(b);z.missed+=+(clash(b)&&!clash(a));
  z.conflictGrants+=+(clash(b)&&authorizes(a));z.spurious+=+(!clash(b)&&clash(a));
 }
}
export function cells(table){return [0,1,2,3].map(w=>cell(table,w));}
export function flat(rows,arm,scope){
 const z=count();
 for(const r of rows)tally(z,cells(readDraft(r.text,arm,scope)),cells(r.key));
 return z;
}
