import {represent} from '../logic72/features.mjs';
import {fixture,nouns,verbs} from './corpus.mjs';
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync as read,writeFileSync as write} from 'node:fs';
export const hash=s=>createHash('sha256').update(s).digest('hex');
export const load=name=>JSON.parse(read('build/73/'+name+'.json'));
export function save(name,data){
 mkdirSync('build/73',{recursive:true});
 const s=JSON.stringify(data)+'\n';
 write('build/73/'+name+'.json',s);
 console.log(name,hash(s));
}
export function encode(terms){
 const d=represent(terms.map(s=>'Proceed exactly when '+s+'.'));
 const x=terms.map((t,i)=>{
  const noun=nouns.findIndex(n=>t.startsWith('the '+n+' '));
  const verb=verbs.findIndex(v=>t==='the '+nouns[noun]+' '+v);
  if(noun<0||verb<0)throw Error('Unrecognized expression');
  // Six selected Gen 2 hidden coordinates plus two departmental bits.
  return [noun,verb,...[0,11,28,44,63,87,99,120].map(k=>+d.features[i][k])];
 });
 return {x,votes:d.votes,vectors:d.vectors};
}
if(import.meta.main){
 const rows=fixture(true);
 save('training',{rows,...encode(rows.map(r=>r.term))});
}
