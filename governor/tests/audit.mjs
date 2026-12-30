import {connect} from '../ui/api.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const id=process.env.OBSERVER_ID||JSON.parse(fs.readFileSync('deploy/observer/.icp/data/mappings/ic.ids.json'))['governance-observer'];
const service=await connect(id);
const rows=[];
let before=0n;
for(let page=0;page<76;page++){
  const {items,info}=await service.snapshot(before);
  if(!items.length)break;
  if(page===0) console.log('Scan',info);
  rows.push(...items);before=items.at(-1).id;
  if(items.length<80)break;
}
const byId=new Map(rows.map(r=>[r.id,r]));
assert.equal(rows.length,byId.size);
assert.ok(rows.length,'The observer has no records to audit');
for(const r of rows){
  assert.ok(r.reviewed>=r.filed);
  if(r.advice.call==='Support'){
    assert.ok(r.advice.refs.length>=3);
    assert.equal(r.advice.route,0);assert.ok(r.advice.score>=90);
    assert.equal(r.action,'Deploy GuestOS To All Subnet Nodes');
    assert.ok(r.advice.checks.every(c=>c.state==='pass'));
    const prior=Array.from(r.advice.refs,i=>byId.get(i));
    if(prior.some(x=>!x) && rows.length<6000)assert.fail('Unresolved evidence before archive capacity');
    if(prior.every(Boolean)){
      assert.ok(prior.every(p=>p.id<r.id&&p.version===r.version&&p.executed>0n&&p.executed<r.filed));
      assert.ok(prior.some(p=>p.action==='Revise Elected GuestOS Versions'));
      assert.ok(new Set(prior.filter(p=>p.action===r.action&&p.target!==r.target&&p.executed+3600n<=r.filed).map(p=>p.target)).size>=2);
    }
  }
  if(r.advice.call==='Reject')assert.ok(r.advice.checks.some(e=>e.state==='conflict'));
}
const counts=key=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]));
console.log('Records',rows.length,counts(r=>r.advice.call),'First status',counts(r=>r.firstStatus),'Current',counts(r=>r.status),'Policy',counts(r=>r.policy));
console.log('Before decision',rows.filter(r=>r.firstStatus===1&&r.deadline>r.reviewed&&(!r.decided||r.reviewed<r.decided)).map(r=>r.id.toString()).slice(0,10));
// Optional compact public snapshot. Only timings, status, classifications and identifiers.
if (process.argv.includes('--csv')) {
  const csv=['proposal_id,filed_utc,reviewed_utc,first_status,decision_utc,deadline_utc,before_decision,policy,route,score,recommendation,evidence_ids'];
  const date=t=>t?new Date(Number(t)*1000).toISOString().replace('.000Z','Z'):'';
  for (const r of rows) {
    const early=r.firstStatus===1 && r.reviewed<r.deadline && (!r.decided || r.reviewed<r.decided);
    assert.match(r.policy,/^\d+\.\d+\.\d+$/);
    assert.ok(['Support','Abstain','Reject'].includes(r.advice.call));
    csv.push([r.id,date(r.filed),date(r.reviewed),r.firstStatus,date(r.decided),date(r.deadline),early,
      r.policy,r.advice.route,r.advice.score,r.advice.call,Array.from(r.advice.refs).join(' ')].join(','));
  }
  fs.mkdirSync('build',{recursive:true});
  fs.writeFileSync('build/reviews.csv',csv.join('\n')+'\n');
}

// Compare fields fixed on first review. Deadlines and final decisions can change.
if(process.argv.includes('--compare-launch')){
  const lines=fs.readFileSync('reports/initial-reviews.csv','utf8').trimEnd().split('\n').slice(1);
  assert.equal(lines.length,208);
  const seconds=s=>BigInt(Date.parse(s)/1000);
  for(const line of lines){
    const [key,filed,reviewed,firstStatus,,,,policy,route,score,call,refs]=line.split(',');
    const r=byId.get(BigInt(key));
    assert.ok(r,'Missing launch review '+key+' (check retention and observer ID)');
    assert.deepEqual([r.filed,r.reviewed,r.firstStatus,r.policy,r.advice.route,r.advice.score,r.advice.call,Array.from(r.advice.refs).join(' ')],
      [seconds(filed),seconds(reviewed),Number(firstStatus),policy,Number(route),Number(score),call,refs],'First review changed for '+key);
  }
  console.log('All',lines.length,'launch records match the published first-review fields.');
}
