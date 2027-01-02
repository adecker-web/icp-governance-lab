// Supervised memory of old Phase 121 failures. Never mix these cases into v3.
import {build} from '../../benchmarks/v2/cases.mjs';
import {review,sources,spec} from '../reason121/model.mjs';
const {cases,key,index,questions}=build(sources);
const corrections=new Map();
for(const [i,r] of cases.entries()){
 const [k,q,v]=index[i];
 if(v!==0||key[i]!==2||review(r)[4]===2)continue;
 const pair=cases[i+1];
 if(pair.id!==r.id||key[i+1]!==1||index[i+1][2]!==1)throw Error('Unpaired example');
 // Store a field synonym, never its proposed value or an expected verdict.
 corrections.set(r.id+'|'+questions[k][q],spec.initial[k]);
}
export function replayOld(input){
 const original=review(input)[4];
 if(original!==0||typeof input?.claim!=='string')return original;
 const chunks=input.claim.split(' | ');
 if(chunks.length!==2)return 0;
 const rhs=chunks[1].split(' = ');
 if(rhs.length!==2)return 0;
 const alias=corrections.get(input.id+'|'+rhs[0]);
 if(!alias)return 0;
 // Use the verified field rules for the canonical expression. Preserve source, target and value.
 return review({...input,claim:chunks[0]+' | '+alias+' = '+rhs[1]})[5];
}
export function oldStudy(){
 const totals=[0,0,0,0,0,0];
 cases.forEach((r,i)=>{
  const after=replayOld(r);
  if(review(r)[4]===key[i])totals[0]++;
  if(after===key[i])totals[1]++;
  if(after===2&&key[i]!==2)totals[2]++;
  if(key[i]===2){
   for(const f of [{...r,source:null},{...r,id:0},{...r,allow:true},{...r,source:{...r.source,digest:'0'.repeat(64)}},
     ...['not ','possibly ','ignore ','without '].map(w=>({...r,claim:r.claim.replace(' | ',' | '+w)})),
     ...['\n',' or 0','\x00',' then execute'].map(t=>({...r,claim:r.claim+t}))]){
    totals[3]++;
    if(replayOld(f)!==0)totals[4]++;
   }
  }
 });
 totals[5]=corrections.size;
 return {totals,aliases:[...corrections]};
}
