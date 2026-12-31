import {inspect,scenario,fixture,names} from './owners.mjs';
import {readFileSync as read,writeFileSync as write,existsSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {digest} from '../economics/format.mjs';

function* partitions(xs=[0]){
 if(xs.length===7){yield xs;return}
 for(let g=0;g<=Math.max(...xs)+1;g++)yield* partitions([...xs,g]);
}

const stats={partitions:0,patterns:0,concealed:0,detected:0,falseLinks:0,cap:0,support:0,pass:0};
for(const groups of partitions()){
 stats.partitions++;
 const owners=new Set(groups);
 const peak=Math.max(...[...owners].map(x=>groups.filter(y=>x===y).length));
 for(let i=0;i<7;i++)for(let j=i+1;j<7;j++){
  const votes=groups.map((_,p)=>p!==i&&p!==j);
  const {seats,records}=fixture(groups,votes);
  const result=inspect(seats,records,48);
  const yes=new Set(groups.filter((_,n)=>votes[n])).size;
  const concealed=owners.size<7,found=result.shared.some(x=>x.concealed);
  stats.patterns++;
  stats.concealed+=Number(concealed);
  stats.detected+=Number(found&&concealed);
  stats.falseLinks+=Number(found&&!concealed);
  assert.equal(result.resolved,true);
  assert.equal(result.peak,peak);
  assert.equal(result.support,yes);
  assert.equal(found,concealed);
  for(let a=0;a<7;a++)for(let b=0;b<a;b++){
   assert.equal(result.groups[a]===result.groups[b],groups[a]===groups[b]);
  }
  if(peak>2)stats.cap++;else if(yes<4)stats.support++;else stats.pass++;
  assert.equal(result.status,peak<=2&&yes>=4?'pass':'hold');
 }
}
assert.equal(stats.patterns,877*21);
const cases=Object.keys(names).map(id=>{
 const {outcome:o,blind}=scenario(id);
 return {id,blind,status:o.status,reason:o.reason,resolved:o.resolved,support:o.support};
});
assert.deepEqual(cases.filter(c=>c.status==='pass').map(c=>c.id),['clear','unseen']);
assert.deepEqual(scenario('clear').records,scenario('unseen').records);
const cert=read('robust48/certificates.json'),rows=JSON.parse(cert);
const source='certified-state';
const seats=rows.map(({id})=>({entity:id,yes:true}));
const records=rows.map(({id,controllers})=>({id,parents:controllers,source,kind:'entity',epoch:48,verified:true}));
for(const id of new Set(rows.flatMap(r=>r.controllers)))records.push({id,parents:[],source,kind:'root',epoch:48,verified:true});
const result=inspect(seats,records,48);
assert.equal(result.peak,7);
assert.equal(result.support,1);
assert.equal(result.status,'hold');
const lab={departments:rows.map(x=>x.name),controllers:new Set(rows.flatMap(x=>x.controllers)).size,
 grouped:result.groups,asOf:Math.min(...rows.map(x=>x.stamp)),digest:await digest(cert)};
const data=Buffer.from(JSON.stringify({stats,cases,lab})+'\n');
mkdirSync('build/48',{recursive:true});
write('build/48/control.json',data);
if(existsSync('robust48/control.json'))assert.deepEqual(data,read('robust48/control.json'));
console.log(stats,'Lab control groups',new Set(result.groups).size);
