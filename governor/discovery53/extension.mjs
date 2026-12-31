// Exploratory replay on the original paired errors, plus every location pair.
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {twoErrors} from './cases.mjs';
import {domain,ask,same,execute,verify} from './rules.mjs';
import {readModel} from './model.mjs';
import {extended,recover8} from './eight.mjs';
const {estimate}=await readModel(JSON.parse(read('discovery53/receipt.json')).checkpoint);
const stats={targeted:0,recovered:0,exactHolds:0,agreementDefers:0,
 laws:0,pairs:0,clean:0,single:0,double:0,wrong:0};
for(const {c,y,x,q} of twoErrors()){
 const reports=y.concat(ask(c,extended.slice(6)));
 const {formula}=recover8(reports);
 const learned=estimate(y).formula;
 stats.targeted++;
 stats.recovered+=+same(c,formula);
 stats.exactHolds+=+(execute(formula,0,x,q)===1);
 stats.agreementDefers+=+(verify(learned,0,[formula],0,x,q)===2);
}
assert.equal(stats.targeted,12288);
assert.ok([stats.recovered,stats.exactHolds,stats.agreementDefers].every(n=>n===stats.targeted));
const idx=extended.map((_,i)=>i);
const pairs=idx.flatMap(i=>idx.filter(j=>i<j).map(j=>[i,j]));
stats.pairs=pairs.length;
for(const c of domain()){
 const y=ask(c,extended);
 stats.laws++;
 const check=(locations,values)=>{
  const reports=[...y];
  locations.forEach((pos,k)=>{reports[pos]+=values[k]});
  const r=recover8(reports);
  if(!r||!same(r.formula,c)||!same(r.changed,locations))stats.wrong++;
 };
 check([],[]);stats.clean++;
 for(const i of idx){check([i],[1]);stats.single++}
 for(const pair of pairs){check(pair,[1,-1]);stats.double++}
}
assert.equal(stats.laws,6561);assert.equal(stats.pairs,28);assert.equal(stats.wrong,0);
const file='extended.json',body=JSON.stringify(stats,null,2)+'\n';
if(existsSync('discovery53/'+file))assert.equal(body,read('discovery53/'+file,'utf8'));
write('build/53/'+file,body);
console.log('Exploratory exact recovery with G and H',stats);
