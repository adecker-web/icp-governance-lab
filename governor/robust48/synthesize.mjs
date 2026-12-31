// Write a preorder decision tree. Ship only the choices that needed backtracking.
import {mkdirSync,writeFileSync} from 'node:fs';
import {root,rules,okay,proposals,fork} from './search.mjs';
const dest='build/48/';
mkdirSync(dest,{recursive:true});
const choices=[],words=[],dead=new Set();
let failures=0;

function solve(A,B,r,node){
 const size=A.length+B.length;
 if(size===1){
  words.push(-1-(A[0]??B[0]));
  return true;
 }
 if(!okay(A.length,B.length,r))return false;
 const key=size<32?r+'a'+A.join(',')+'b'+B.join(','):null;
 if(key&&dead.has(key))return false;
 const options=proposals(A,B,r),base=words.length,prior=choices.length;
 for(const [rank,opt] of options.entries()){
  const {q,k}=opt;
  if(rank)choices.push([node,q,k]);
  words.push(q+rules.length*(k+1));
  const branches=fork(A,B,opt);
  if(branches.every(([a,b],i)=>solve(a,b,r-1,2*node+i)))return true;
  words.length=base;
  choices.length=prior;
  failures++;
 }
 if(key)dead.add(key);
 return false;
}

if(!solve(...root(),19,1))throw Error('No strategy found');
const data=Buffer.alloc(4*words.length);
words.forEach((x,i)=>data.writeInt32LE(x,4*i));
writeFileSync(dest+'compare.bin',data);
writeFileSync(dest+'choices.json',JSON.stringify(choices)+'\n');
console.log('Tree nodes',words.length,'backtracks',failures,'exceptions',choices.length);
