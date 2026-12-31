import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {review,methods,title,describe} from './review.mjs';

const stats=await review(), lines={};
mkdirSync('build/44',{recursive:true});
for(const file of ['Evaluation','Training']){
 const code=readFileSync('proof44/'+file+'.lean','utf8');
 code.split('\n').forEach((line,i)=>{
  const name=line.match(/^theorem ((?:rule|reject|possible)\w+) /)?.[1];
  if(name)lines[name]=i+1;
 });
}
writeFileSync('build/44/lines.json',JSON.stringify(lines)+'\n');
const out=[
 '# Which payments can follow each other?',
 '',
 '[Interactive lab](https://r5xd5-ziaaa-aaack-qaaiq-cai.icp.net/?proof44) · [Method](README.md) · [Frozen predictions](proposal.json) · [Counterexamples](record.json)',
 '',
 'A safe book and valid individual payments are assumed. A blocked reward or spending limit increase leaves the book alone. Each row links to a Lean theorem about the proposed staking exit. Click a rejected first guess to see its disproof.',
 '',
 'The direct Lean transition agreed with the search on '+stats.cases.toLocaleString('en-US')+' small examples. Lean checked '+stats.rows.length+' exact rules and '+stats.rejected+' competing rules failed with concrete counterexamples.',
 '',
 '“Different IDs” requires distinct ticket numbers. “Combined funds” requires the sum to fit the second claim’s balance. “Spending limit” requires that sum to fit the unspent budget. Each extra condition applies only where the proved rule lists it.',
 ''];
for(const [label,part] of [['Held out',stats.test],['Training',stats.train]]){
 out.push('## '+label+' · '+part.subset.length+' pairs','','| First proposal | Correct | Too weak | Too strict | Total attempts |','| --- | ---: | ---: | ---: | ---: |');
 for(const [key,name] of Object.entries(methods)){
  const {correct,weak,strict,attempts}=part.counts[key];
  out.push('| '+[name,correct,weak,strict,attempts].join(' | ')+' |');
 }
 out.push('','| Ordered pair | Model’s first proposal | Proved condition | Model attempts | Fixed attempts | Examples |','| --- | --- | --- | ---: | ---: | ---: |');
 for(const {pair,test,mask,guided,plain,count} of part.subset){
  const link=(label,key)=>'['+label+']('+(test?'Evaluation':'Training')+'.lean#L'+lines[key]+')';
  const guess=guided[0]===mask?'Correct':link(describe(guided[0]),'reject'+pair+'_'+guided[0]);
  out.push('| '+[title(pair),guess,link(describe(mask),'rule'+pair),guided.length,plain.length,count].join(' | ')+' |');
 }
 out.push('');
}
out.push('Attempts count candidate conditions examined until the proved answer. The comparison starting with the most common training rule uses fixed order for the rest. This is a descriptive extension of the first-guess baseline. No elapsed time or general reasoning gain is inferred.','');
writeFileSync('build/44/DASHBOARD.md',out.join('\n'));
