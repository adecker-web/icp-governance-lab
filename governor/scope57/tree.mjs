// The upper certificate stores questions in preorder, with the no branch first.
// Reconstruct the tree from scratch. Check all possible reply histories that
// respect at most one incorrect report, including an error on the last question.
import {start,update,agree} from './evidence.mjs';
export function decodeTree(tables,record){
 if(!record||record.options.join()!==tables.join()||!/^[0-9a-f]+$/.test(record.moves)||
    !Number.isInteger(record.depth)||record.depth<1||record.depth>15)throw Error('Wrong tree');
 let index=0,depth=0;
 function visit(live,d){
  if(!live.length||d>record.depth)throw Error('Empty or overlong response path');
  if(live.length===1){
   depth=Math.max(depth,d);
   return {size:1,answer:agree(live)};
  }
  if(index>=record.moves.length)throw Error('Unresolved leaf');
  const j=parseInt(record.moves[index++],16);
  return {size:live.length,j,next:[visit(update(live,j,0),d+1),visit(update(live,j,1),d+1)]};
 }
 const root=visit(start(tables),0);
 if(index!==record.moves.length||depth!==record.depth)throw Error('Unused data or inaccurate depth');
 return root;
}
export function path(root,table,wrong=-1){
 const steps=[];
 let node=root;
 while(node.next){
  const j=node.j,bit=(table>>j&1)^Number(steps.length===wrong);
  node=node.next[bit];steps.push([j,bit,node.size]);
 }
 return {steps,answer:node.answer};
}
