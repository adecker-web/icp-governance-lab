// Read-only IC client. Writes files into trial/reports; never writes to the IC.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {connect} from '../ui/api.mjs';
import {ID,START,END,SETTLE,ISO,journal,publishable,stamp,closes,warnings} from './core.mjs';
import {outputs} from './report.mjs';
import assert from 'node:assert/strict';

const dir=fileURLToPath(new URL('./reports/',import.meta.url));
const get=file=>fs.readFileSync(path.join(dir,file),'utf8');
const has=file=>fs.existsSync(path.join(dir,file));
const current=has('latest.json')?JSON.parse(get('latest.json')).publication:0;
const api=await connect(ID);
const data=await journal(api),target=publishable(data);
console.log('Observed at',stamp(data.clock),'rows',data.rows.length,'due',target,'published',current);
for(const w of warnings(data))console.warn(w);
assert.ok(Number.isInteger(current)&&current>=0&&current<=target,'Published index is ahead of available data.');
// The one-time launch receipt exercises the same authenticated push as the reports.
// Only write after a successful scan inside the trial. Never fabricate a week zero.
if(!target&&!has('launch.json')&&!process.argv.includes('--check')&&data.clock>=START){
  assert.ok(data.health.lastSuccess>=START&&data.health.scans>0,'Waiting for first trial scan.');
  const launch={protocol:1,type:'observer launch check',observer:ID,schema:data.health.schema,
    verifiedAt:ISO(data.clock),lastSuccessfulScan:ISO(data.health.lastSuccess),
    trialScans:data.health.scans,observationsAtCheck:data.rows.length,
    enrollmentOpens:ISO(START),firstClose:ISO(closes[0]),enrollmentEnds:ISO(END),settlement:ISO(SETTLE)};
  fs.writeFileSync(path.join(dir,'launch.json'),JSON.stringify(launch,null,2)+'\n',{flag:'wx'});
  console.log('Verified first trial scan. Prepared launch receipt.');
}
const files=outputs(data,target);
for(const [file,value] of Object.entries(files)){
  if(!has(file)||!file.startsWith('week-'))continue;
  assert.equal(get(file),value,'Previously published observation changed in '+file+'. Investigate before publishing.');
}
if(current===target){
  if(target)for(const file of Object.keys(files)){
    assert.ok(has(file),'Published report missing '+file);
    if(file==='cumulative.csv'||file==='settlement.md')assert.equal(get(file),files[file]);
    if(file==='latest.json'){
      // Preserve health at original collection. Counts and all periods must reproduce.
      const {healthAtCollection,...stored}=JSON.parse(get(file));
      const {healthAtCollection:now,...actual}=JSON.parse(files[file]);
      assert.deepEqual(stored,actual,'Published totals have changed.');
    }
  }
  console.log(target===14?'Settlement complete. No further publications.':'Next cutoff',target<14?stamp(closes[target]):'');
}else if(process.argv.includes('--check'))throw Error('A publication is due.');
else{
  for(const [file,text] of Object.entries(files)){
    if(!has(file)||get(file)!==text)fs.writeFileSync(path.join(dir,file),text);
  }
  console.log('Prepared reports through',stamp(closes[target-1]));
}
