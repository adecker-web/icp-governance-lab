import assert from 'node:assert/strict';
import {fit,forecast,group,key,choose,sensitivity} from '../trust91/model.mjs';
import {replay,training} from '../trust91/data.mjs';
import data from '../trust91/input.json' with {type:'json'};
import rule from '../trust91/model.json' with {type:'json'};
import expected from '../trust91/report.json' with {type:'json'};
import {grade,checks} from '../trust91/grade.mjs';
import {probes} from '../trust91/controls.mjs';
const onlyFamily=training.map(r=>({...r,lm:10000-r.lm}));
assert.deepEqual(replay(onlyFamily),data);
assert.equal(new Set(data.examples.map(x=>x[1])).size,49);
for(const f of data.folds){
 assert.ok(f.lastClose<f.start&&f.train.every(id=>!f.test.includes(id)));
}
assert.deepEqual(fit(data.examples),rule);assert.deepEqual(fit([...data.examples].reverse()),rule);
assert.deepEqual(grade(),expected);assert.equal(expected.status,'reject');
assert.equal(key(2,[100,200,999,1099]),4);assert.equal(key(2,[100,200,999,1100]),5);
for(const p of [null,[],[0,0,0,1.1],[0,0,0,-1],[0,0,10001,0],[0,0,0,NaN]])assert.deepEqual(choose(rule,2,p),[[0]]);
for(const x of probes.slice(0,14))assert.deepEqual(forecast(rule,x),[[0]]);
for(const [i,row] of rule.slice(1).entries()){
 const bounds=sensitivity(row);
 if(!row[1])assert.ok(bounds[0]>0&&row[4]>=8&&row[5]>=3&&row[6]>=3&&row[7]>=4&&row[8]*2>row[7]);
 const p=[0,0,0,i%2?1000:999],[[ok,,k,a,b,c],[base,blend,final]]=choose(rule,Math.floor(i/2),p);
 assert.equal(ok,1);assert.equal(k,i);assert.equal(base,p[a]);
 assert.equal(blend,Math.floor((p[a]+p[b])/2));assert.equal(final,c?base:blend);
 assert.ok(final>=Math.min(...p)&&final<=Math.max(...p));
}
function mock(values){
 return values.flatMap(([base,local],j)=>[0,1].map(y=>[j,2*j+y+1,0,y,...[base,local,base,base].map(v=>y?10000-v:v)]));
}
const win=[5000,0],lose=[0,5000],close=[1000,0];
assert.equal(group(mock([win,win,win,win]),0)[1],0);
assert.equal(group(mock([win,win,win]),0)[1],2);
assert.equal(group(mock([win,win,[0,100],[0,100]]),0)[1],3);
assert.equal(group(mock([win,close,close,[0,4000]]),0)[1],4);
assert.equal(group(mock([lose,lose,lose,lose]),0)[1],1);
for(const [k,n] of [['replay',19],['fresh',6]]){
 const g=expected.groups[k];
 assert.equal(g.routes.reduce((a,b)=>a+b,0),21*n);
 assert.deepEqual(checks({...g,active:null},n),['coverage']);
 const missing=structuredClone(g);delete missing.daily.results.age;
 assert.ok(checks(missing,n).includes('daily.age'));
}
console.log('Checked replay boundaries, disagreement, all fallback reasons, single-period sensitivity and incomplete evidence.');
