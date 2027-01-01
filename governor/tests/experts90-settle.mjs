import assert from 'node:assert/strict';
import {compare} from '../experts90/settle.mjs';
import {extension,fingerprint,prepare,resolve} from '../experts90/forward.mjs';
import {ns,DAY} from '../stall89/data.mjs';
import {first,close} from '../select88/panel.mjs';
import {cohort} from '../select88/forward.mjs';
import {preset} from '../stall89/forward.mjs';
import {tmpdir} from 'node:os';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
const filings=Array.from({length:22},(_,i)=>[145779+i,1798866060+i,'elect','GuestOS','release-2027-01-02_11-42-base','',
 {replica_version_to_elect:i.toString(16).padStart(40,'7')}]);
const files={lo:145779,hi:145800,rows:filings};
const docs=cohort(files);
assert.equal(docs.length,20);assert.equal(docs.at(-1).id,145798);
const probability=[6000,7300,6800],infer=rows=>rows.map(()=>probability);
const archive=Object.fromEntries(docs.map(d=>{
 const record=preset(d,probability),expert=extension(d,record);
 return [d.id,{time:d.filed+1,url:'https://example.invalid/'+d.id,record,expert,
  digest:fingerprint(record),expertDigest:fingerprint(expert)}];
}));
const start=first(docs[0].filed),now=close(docs.at(-1).filed)+DAY;
const source={arrivals:new Map(docs.slice(0,12).map(d=>[d.version,[ns(start+4*DAY)]])),end:68012,tail:ns(now)};
const run=(a=archive,s=source)=>compare(docs,a,s,now,infer);
const root=mkdtempSync(join(tmpdir(),'phase90-')),r=archive[145779];
try{
 writeFileSync(root+'/145779.json',JSON.stringify(r.record)+'\n');
 const out=root+'-out';
 try{
  assert.equal(prepare(files,root,out),1);
  assert.deepEqual(JSON.parse(readFileSync(out+'/145779.json')),r.expert);
 }finally{rmSync(out,{recursive:true,force:true})}
}finally{rmSync(root,{recursive:true,force:true})}
assert.equal(compare([],{},source,now,infer).status,'pending');
const absent=structuredClone(archive);delete absent[145779];
assert.equal(run(absent).status,'incomplete');assert.ok(!run(absent).scores);
const partial=structuredClone(archive);delete partial[145779].expert;
assert.deepEqual(run(partial).missing,[145779]);assert.ok(!run(partial).scores);
assert.equal(run(archive,{...source,tail:ns(start)}).status,'pending');
const paths=e=>resolve(docs[0],r.record,r.expert,e);
assert.deepEqual(paths([ns(start+DAY)])[1],paths([])[1]);
assert.notDeepEqual(paths([ns(start+DAY)-1n])[1],paths([])[1]);
for(const mutate of [p=>p.time=start,p=>p.time=docs[0].filed-1,p=>p.expertDigest='0',
 p=>p.expert.paths[5][1][4]++,p=>p.record.phase89.paths[4][1][0][3]++,
 p=>{p.expert.paths[9][18][6]++;p.expertDigest=fingerprint(p.expert)}]){
 const bad=structuredClone(archive);mutate(bad[145779]);assert.throws(()=>run(bad));
}
const events=new Map(source.arrivals);events.set(docs[0].version,[ns(r.time)+999999999n]);
assert.throws(()=>run(archive,{...source,arrivals:events}));
const complete=run();
assert.equal(complete.scores.daily.n,420);assert.equal(complete.scores.active.n,252);
assert.equal(complete.scores.inactive.n,168);assert.equal(complete.promote,false);assert.equal(complete.voting,false);
const quiet=run(archive,{...source,arrivals:new Map()});
assert.deepEqual(quiet.failed,['coverage']);assert.equal(quiet.status,'reject');
console.log('Synthetic 20-release comparison verified. Rejected late, partial, altered and single-subgroup evidence.');
