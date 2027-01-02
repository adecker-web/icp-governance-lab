import {step} from '../paths80/model.mjs';
import {vectors,rank} from './router.mjs';
// Title inference can pick a program, never change the source type.
// The checked value is a forecast of one field, never a governance vote.
export function generate(head,[meta,before,op,parents,...extra]){
 const [id,k,,,matched,claim]=meta;
 const [first,second]=rank(head,vectors.get(id));
 const tries=first===k?1:2,found=first===k||second===k;
 const after=found?step(before,op):null;
 let chain=null;
 if(found&&parents.length)chain=[...extra,op].reduce((s,v)=>s&&step(s,v),before);
 const code=!matched?1:claim?claim:!found?6:!after?2:parents.length?3:0;
 return [[code,first,second,tries],meta,before,op,after??[],parents,chain??[]];
}
