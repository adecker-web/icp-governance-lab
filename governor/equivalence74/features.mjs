import assert from 'node:assert/strict';
import {represent} from '../logic72/features.mjs';
import {hash,save,load} from './io.mjs';

// The same title produces the same input regardless of its proposal number or result.
export function clean(text){
 return text.normalize('NFKD').toLowerCase()
  .replace(/https?:\/\/\S+/g,' link ')
  .replace(/\b[a-z2-7]{5}(?:-[a-z2-7]{1,5})+\b/g,' identifier ')
  .replace(/\b[a-f0-9]{7,}\b/g,' revision ')
  .replace(/\b(subnet|operator|provider|canister)\s*:?\s+(?!nodes\b|named\b|added\b|would\b|which\b)[a-z2-7]{5}\b/g,'$1 identifier ')
  .replace(/\b[a-z0-9]*\d[a-z0-9]*\b/g,' number ')
  .replace(/[^a-z]+/g,' ').trim().slice(0,138).trim();
}
export function terms(s){
 const w=s.split(' ').filter(Boolean);
 return [...new Set(w.concat(w.slice(1).map((t,j)=>w[j]+' '+t)))].sort();
}
export function prepare(split,training){
 const entries=load(split+'-titles');
 const titles=entries.map(([id,s])=>({id,line:clean(s),digest:hash(s)}));
 const names=[...new Set(titles.map(r=>r.line).filter(Boolean))].sort();
 const descriptors=names.map(terms);
 const key=split==='train'?new Map(load('train-key')):null;
 const labels=training?.labels??[...new Set(key.values())].sort();
 const vocab=training?.vocab??[...new Set(descriptors.flat())].sort();
 const index=new Map(vocab.map((k,i)=>[k,i]));
 const votes=[],embeddings=[];
 for(let i=0;i<names.length;i+=128){
  const r=represent(names.slice(i,i+128));
  votes.push([r.vectors,r.votes]);embeddings.push(...r.features);
 }
 const lines=names.map((line,i)=>{
  const terms=descriptors[i];
  const lexical=terms.map(t=>index.get(t)).filter(j=>j!==undefined);
  const projected=[0,11,28,44,63,87,99,120].flatMap((k,j)=>embeddings[i][k]==='1'?[vocab.length+j]:[]);
  return {terms,lexical,x:[...lexical,...projected,vocab.length+8]};
 });
 const list=titles.map(({id,digest,line})=>[id,digest,names.indexOf(line)]);
 const window=load(split+'-window');
 assert.equal(window.hi-window.lo+1,list.length+window.missing.length+window.excluded.length);
 if(training)return {names,lines,votes,list,window};
 const seen=new Set(),lessons=[],counts=labels.map(()=>0);
 for(const [id,,i] of list){
  const y=labels.indexOf(key.get(id));assert.ok(y>=0);counts[y]++;
  if(i<0||seen.has(i))continue;
  seen.add(i);lessons.push([i,y]);
 }
 assert.equal(lessons.length,names.length);
 console.log('Training titles',list.length,names.length,'features',vocab.length+9,'operations',labels.length);
 // Retain vocabulary and row fingerprints. Do not republish proposal text or parties.
 return {labels,vocab,lines,votes,lessons,counts,window,hashes:names.map(hash),source:hash(JSON.stringify(entries)),keys:hash(JSON.stringify([...key]))};
}
if(import.meta.main)save('training',prepare('train'));
