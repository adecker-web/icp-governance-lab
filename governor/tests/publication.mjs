// Exercise the actual CLI with an isolated, network-free observer and clock.
// Never write simulated data to the real reports folder.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const sandbox=fs.mkdtempSync(path.join(os.tmpdir(),'governance-publisher-'));
const reports=path.join(sandbox,'trial','reports');
const file=name=>path.join(reports,name);
const read=name=>fs.readFileSync(file(name),'utf8');
const run=(n,check=false)=>execFileSync(process.execPath,['trial/publish.mjs',...(check?['--check']:[])],
  {cwd:sandbox,env:{TEST_CUTOFF:String(n)},encoding:'utf8',stdio:'pipe'});
try{
  fs.mkdirSync(reports,{recursive:true});
  fs.mkdirSync(path.join(sandbox,'ui'));
  for(const name of ['core','publish','report']){
    fs.copyFileSync(new URL('../trial/'+name+'.mjs',import.meta.url),path.join(sandbox,'trial',name+'.mjs'));
  }
  fs.copyFileSync(new URL('./trial-fixture.mjs',import.meta.url),path.join(sandbox,'ui','api.mjs'));
  run(0,true);
  assert.deepEqual(fs.readdirSync(reports),[]);
  run(0);assert.deepEqual(fs.readdirSync(reports),['launch.json']);
  let first,day90;
  for(let n=1;n<=14;n++){
    if(n===4)continue; // Simulate a lost trigger.
    run(n);run(n,true);
    const latest=JSON.parse(read('latest.json'));
    assert.equal(latest.publication,n);
    if(n===1)first=read('week-01.md');
    if(n===5)assert.ok(read('week-04.csv').includes('proposal_id'));
    if(n===13)day90=latest;
    if(n===14){
      assert.equal(day90.overall.observed,1560);
      assert.equal(day90.overall.open,65);
      assert.equal(latest.overall.observed,1560);
      assert.equal(latest.overall.open,0);
      assert.equal(read('week-01.md'),first);
      assert.ok(read('settlement.md').includes('Post-trial'));
    }
  }
  const contents=()=>Object.fromEntries(fs.readdirSync(reports).map(name=>[name,read(name)]));
  const saved=contents();
  assert.equal(Object.keys(saved).length,31);
  run(14);assert.deepEqual(contents(),saved);
  fs.appendFileSync(file('week-01.csv'),'invalid\n');
  assert.throws(()=>run(14,true),err=>err.stderr.includes('Previously published observation changed in week-01.csv'));
  console.log('Publication tests passed. 1,560 synthetic reviews, one missed run, 65 late outcomes, retry and integrity checks.');
}finally{
  fs.rmSync(sandbox,{recursive:true,force:true});
}
