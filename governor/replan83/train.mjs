import assert from 'node:assert/strict';
import {match} from '../paths80/match.mjs';
import {read,older,later} from '../paths80/inputs.mjs';
import {week,day} from '../paths80/model.mjs';
import {prompt,group} from './prompts.mjs';
import {hash,save} from './io.mjs';
import cases from '../adaptive81/cases.json' with {type:'json'};
import source from '../adaptive81/training.json' with {type:'json'};
const hour=day/24,ns=t=>BigInt(t)*1000000000n;
const {data,digest}=match(older);
assert.equal(digest,source.digest);
const base=data.filter(z=>!z.reason&&BigInt(z.start)+BigInt(week)<ns(source.cutoff));
assert.equal(hash(JSON.stringify(base.map(z=>z.id))),source.ids);assert.equal(base.length,1507);
const label=(id,start,k,f,dt)=>{
 const token=prompt(f);assert.equal(group[token],k);
 return {id,start,token,one:Number(dt<=hour),six:Number(dt<=6*hour)};
};
const training=base.map(z=>{
 const f=z.r.kind==='guest'?[1]:z.r.kind==='engine'?[0,0,0,Math.round(z.target[2]*10000)]:
  [2,z.r.args.node_ids_add.length,z.r.args.node_ids_remove.length];
 return label(z.id,z.start,z.r.k,f,z.changes[0]?.elapsed);
});
const cut2=Math.min(...read(later,'requests').filter(r=>r.id>145000).map(r=>r.filed));
const feedback=cases.map(c=>label(c.id,c.start,c.k,c.packet[2],c.trace[2]?.[0]));
const mature=x=>BigInt(x.start)+BigInt(week)<ns(cut2)&&x.id<=145000;
const phases=[training,feedback.filter(mature),feedback.filter(r=>!mature(r))];
// Same one-week delay for every example, even when an early change was already visible.
const rows=phases.map(p=>p.toSorted((a,b)=>a.start.localeCompare(b.start)||a.id-b.id).map(r=>[r.id,r.token,r.one,r.six]));
assert.equal(new Set(rows.flat().map(r=>r[0])).size,2204);
assert.ok(rows[1].every(r=>r[0]<=145000));
save('training',{cutoff:[source.cutoff,cut2],source:digest,rows});
console.log('Closed feedback batches',rows.map(a=>a.length));
