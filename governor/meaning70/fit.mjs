import {ensure} from '../integrated68/kernel.mjs';
import samples from './lessons.json' with {type:'json'};
export function examples(rows){
 const seen=new Set();
 return rows.map(({line,proceed})=>{
  const match=/^The judge ([a-z]+(?: [a-z]+)?) the (license|permit|injunction|restriction)\.$/.exec(line);
  ensure(match&&typeof proceed==='boolean'&&!seen.has(line),'Malformed training contrast');
  seen.add(line);
  return {verb:match[1],ban:['injunction','restriction'].includes(match[2]),proceed};
 });
}
export function fit(rows){
 const words=[...new Set(rows.map(x=>x.verb))].sort();
 const weights=words.map(word=>{
  // Infer whether this operation makes an instrument active. Learn a
  // direction only when *both* object classes agree without exception.
  const group=rows.filter(x=>x.verb===word);
  const tally=b=>group.filter(x=>x.ban===b).reduce((s,x)=>s+(x.proceed!==x.ban?1:-1),0);
  const n=tally(false)+tally(true);
  return Math.abs(n)===group.length&&tally(true)*tally(false)>0?n:0;
 });
 return {words,weights};
}
export const training=examples(samples),model=fit(training);
export const dictionary=model.words.map((s,i)=>[s,i+3]);
export const serialize=(tag,weights)=>'SSGI70 '+tag+' '+weights.join(',')+'\n';
