import assert from 'node:assert/strict';
import {clean} from '../equivalence74/features.mjs';
import {load as older} from '../retrieval75/io.mjs';
import {save,hash} from './io.mjs';
import training from '../retrieval75/training.json' with {type:'json'};
import archive from '../retrieval75/predictions.json' with {type:'json'};
import labels from '../retrieval75/targets.json' with {type:'json'};
import titles from '../retrieval75/public-titles.json' with {type:'json'};
import source from '../retrieval75/validation.json' with {type:'json'};
import catalog from '../retrieval75/catalog.json' with {type:'json'};
import {families} from './family.mjs';
function check(d,expected){
 const computed=[];
 for(let i=0;i<d.rows.length;i+=128){
  const group=d.rows.slice(i,i+128);
  computed.push(['hidden','votes'].map(k=>hash(Buffer.concat(group.map(r=>Buffer.from(r[k],'base64'))))));
 }
 assert.deepEqual(computed,expected);assert.deepEqual(d.checkpoints,expected);
}
const dev=older('development'),prev=older('holdout');
check(dev,training.checkpoints);check(prev,archive.checkpoints);
assert.deepEqual(dev.rows.map(r=>[r.id,hash(r.name),r.label,r.miss]),training.index);
const sourceMap=new Map(source.checks),key=new Map(labels),original=new Map(titles);
const rows=dev.rows.map(({name,id,hidden,votes,label})=>({name,id,hidden,votes,label,extra:false,error:false}));
const reference=rows.map(r=>r.name);
for(const [id,h,i,g] of archive.proposals){
 if(g!=='primary')continue;
 const {name,hidden,votes}=prev.rows[i];
 assert.equal(hash(original.get(id)),h);assert.equal(clean(original.get(id)),name);
 assert.equal(hash(name),archive.rows[i].digest);
 reference.push(name);
 if(sourceMap.get(id)!=='matched')continue;
 const label=key.get(id),error=catalog.operations[archive.rows[i].top[0]].name!==label;
 rows.push({id,name,hidden,votes,label,extra:true,error});
}
assert.deepEqual([rows.length,reference.length,new Set(reference).size,rows.filter(r=>r.error).length],[217,234,234,81]);
const assignment=families(rows.map(r=>r.name));
rows.forEach((r,i)=>r.family=assignment[i]);
save('dev',{rows,reference});
console.log('Training records',rows.length,'families',new Set(assignment).size);
