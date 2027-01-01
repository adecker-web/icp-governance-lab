// Exploratory review after scoring. Do not train from this file or alter the registered test.
import assert from 'node:assert/strict';
import {load,save,hash} from './io.mjs';
import {order,methods} from './rank.mjs';
import {clean} from '../equivalence74/features.mjs';
import archive from './predictions.json' with {type:'json'};
import keys from './targets.json' with {type:'json'};
import report from './results.json' with {type:'json'};
import catalog from './catalog.json' with {type:'json'};
import model from './models.json' with {type:'json'};
import t from './training.json' with {type:'json'};
import {library} from './evidence.mjs';
const benchmark=new Map(keys),text=new Map(load('later-titles'));
const ops=catalog.operations.map(r=>r.name),w=model.rank.w;
const byAction={},unflagged=[],families={},titles=[];
const motion=[13,14,17,18];
const bump=(obj,k)=>obj[k]=(obj[k]??0)+1;
for(const [id,digest,i,group] of archive.proposals){
 if(group!=='primary')continue;
 const y=benchmark.get(id),row=archive.rows[i],guess=ops[row.top[0]];
 assert.equal(hash(text.get(id)),digest);
 titles.push([id,text.get(id)]);
 assert.equal(hash(clean(text.get(id))),row.digest);
 const data=Buffer.from(row.features,'base64');
 const x=row.shortlist.map((_,j)=>[...data.subarray(j*30,(j+1)*30)]);
 const ranked=order(w,x),labels=ranked.map(j=>ops[row.shortlist[j]]);
 assert.deepEqual(labels.slice(0,3),row.top.map(k=>ops[k]));
 const rank=labels.indexOf(y)+1;
 const a=byAction[y]??={total:0,correct:0,keyword:0,top3:0,inNine:0,asked:0,wrongChoices:{},positions:{}};
 a.total++;a.correct+=+(guess===y);a.top3+=+(rank>0&&rank<=3);a.inNine+=+(rank>0);
 a.keyword+=+(ops[row.preds[methods.indexOf('keyword')]]===y);a.asked+=+(row.flags.length!==0);
 if(y!==guess)bump(a.wrongChoices,guess);
 bump(a.positions,rank||'absent');
 if(!row.flags.length&&y!==guess)unflagged.push({id,guess,actual:y,nearest:row.nearest,raw:row.raw});
 if(y!=='UpdateCanisterSettings')continue;
 const prefix=clean(text.get(id)).split(' ').slice(0,6).join(' ');
 const family=families[prefix]??={n:0,ids:[],wrongChoices:{},paired:0,marginSum:0,motionTerms:0,gen2Terms:0,otherTerms:0};
 family.n++;family.ids.push(id);
 if(guess===y)continue;
 bump(family.wrongChoices,guess);
 if(!rank)continue;
 family.paired++;
 // Exact decomposition of the frozen score difference, not a retrained model.
 w.forEach((v,k)=>{
  const diff=v*(x[ranked[0]][k]-x[ranked[rank-1]][k]);
  family.marginSum+=diff;
  family[motion.includes(k)?'motionTerms':k>=26?'gen2Terms':'otherTerms']+=diff;
 });
}
for(const f of Object.values(families))assert.equal(f.marginSum,f.motionTerms+f.gen2Terms+f.otherTerms);
for(const [key,field] of [['total','n'],['top3','top3'],['inNine','shortlist'],['asked','ask']])
 assert.equal(Object.values(byAction).reduce((n,a)=>n+a[key],0),report.primary[field]);
assert.equal(unflagged.length,report.primary.retainedErrors);
const {rows}=load('development');
assert.deepEqual(rows.map(q=>[q.id,hash(q.name),q.label,q.miss]),t.index);
const base=library(rows.filter(r=>!r.extra)),prior=rows.filter(r=>r.extra);
const replay=prior.filter(q=>{
 const {choices,shortlist}=base.retrieve(q),idx=order(model.initial.w,shortlist.map(j=>choices[j].features))[0];
 return ops[shortlist[idx]]===q.label;
});
const developmentOnly={total:prior.length,correct:replay.length};
const sorted=Object.fromEntries(Object.entries(byAction).sort((a,b)=>b[1].total-a[1].total));
save('diagnosis',{developmentOnly,unflagged,families,byAction:sorted});
save('public-titles',titles);
