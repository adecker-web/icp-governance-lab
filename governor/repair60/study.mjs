// Shared construction and scoring, with a separate fact table interpreter.
import {corpus,oracle} from '../scope57/study.mjs';
import {blocks,reference,read,pack,accepts} from '../critic59/study.mjs';
import {count,tally,cells} from '../concept58/logic.mjs';
import {cell} from '../scope57/logic.mjs';
export const keys=['oldPrimary','oldHard','contrast','distant'];
export const names=['previous','native','plain','withScores','noSpans','spansOnly','old'];
export function drafts(held,arms,choices=names){
 const truth=reference(held),lists=blocks(held);
 const rows=[];
 for(let i=0;i<4;i++)for(const row of corpus(lists,i)){
  const ref=read(row.text,truth);
  if(ref.table!==row.key)throw Error('Compiler disagreement');
  for(const [j,c] of ref.clauses.entries()){
   const label={k:truth[c.v],link:c.link===null?null:truth[c.link],p:c.p};
   if(oracle([label])!==ref.bits[j])throw Error('Clause mismatch');
  }
  const models=Object.fromEntries(choices.map(k=>[k,read(row.text,arms[k])]));
  if(!Object.values(models).every(z=>z?.bits.length===ref.bits.length))throw Error('Missing interpretation');
  rows.push({...row,block:i,ref,models});
 }
 return rows;
}
export function metrics(held,rows,k,arm){
 const errors=Object.entries(reference(held)).filter(([s,y])=>arm[s]!==y).map(([s,y])=>[s,arm[s],y]);
 const sets=Array.from({length:4},count),all=count();
 for(const row of rows){
  const got=cells(row.models[k].table),want=cells(row.key);
  tally(all,got,want);tally(sets[row.block],got,want);
 }
 return {phrases:96-errors.length,errors,sets,all};
}
export function differences(rows){
 const cases={misses:[],falseGrants:[],recovered:[],blocked:[],newMisses:[],newFalse:[],remainingMisses:[],remainingFalse:[]};
 let corrected=0,regressed=0;
 for(const [i,row] of rows.entries())for(let w=0;w<4;w++){
  const {previous:p,native:q}=row.models;
  const want=accepts(row.ref,w),old=accepts(p,w),now=accepts(q,w);
  const left=cell(p.table,w)===cell(row.key,w),right=cell(q.table,w)===cell(row.key,w);
  corrected+=+(!left&&right);regressed+=+(left&&!right);
  if(want&&!old)cases.misses.push([i,w]);
  if(!want&&old)cases.falseGrants.push([i,w]);
  if(want&&!old&&now)cases.recovered.push([i,w]);
  if(!want&&old&&!now)cases.blocked.push([i,w]);
  if(want&&old&&!now)cases.newMisses.push([i,w]);
  if(!want&&!old&&now)cases.newFalse.push([i,w]);
  if(want&&!now)cases.remainingMisses.push([i,w]);
  if(!want&&now)cases.remainingFalse.push([i,w]);
 }
 return {cases,corrected,regressed};
}
export function withSource(row,w){
 return {t:pack(row.ref,w),n:row.ref.bits.length,yes:accepts(row.ref,w),effect:cell(row.key,w)};
}
