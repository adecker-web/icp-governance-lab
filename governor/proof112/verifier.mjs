import {isDeepStrictEqual as same} from 'node:util';
import {vectors,rank} from './router.mjs';
// Do not call the generator or its simulator. The source is reconstructed
// by archive() and the evidence is compared with exact identifiers.
function apply(state,op){
 if(!state.length)return [];
 const [tag,a,b,c]=op;
 if(tag===1)return [a];
 if(tag===0){
  const [old,next,t]=state;
  const ok=t===10000?a===next||a===old&&b===next:a===old&&(t===0||b===next);
  return ok?[a,b,c]:[];
 }
 const nodes=new Set(state);
 for(const x of op.slice(3,3+a)){
  if(nodes.has(x))return [];
  nodes.add(x);
 }
 for(const x of op.slice(3+a))if(!state.includes(x)||!nodes.delete(x))return [];
 return [...nodes].sort((x,y)=>x-y);
}
export function inspect(head,[src,prior,command,deps,...steps],receipt){
 if(!Array.isArray(receipt)||receipt.length!==7)return 7;
 const [header,meta,before,op,target,parents,alt]=receipt;
 if(!same([meta,before,op,parents],[src,prior,command,deps]))return 7;
 const [a,b]=rank(head,vectors.get(src[0])),used=a===src[1]?1:2,hit=used===1||b===src[1];
 const expected=hit?apply(prior,command):[];
 const chain=hit&&deps.length?steps.concat([command]).reduce(apply,prior):[];
 if(!same(expected,target)||!same(chain,alt))return 7;
 let code=0;
 if(parents.length)code=3;
 if(!expected.length)code=2;
 if(!hit)code=6;
 if(src[5])code=src[5];
 if(src[4]!==1)code=1;
 return same(header,[code,a,b,used])?code:7;
}
