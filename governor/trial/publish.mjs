// Read-only IC client. Writes files into trial/reports; never writes to the IC.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {connect} from '../ui/api.mjs';
import {ID,journal,publishable,stamp,closes,warnings} from './core.mjs';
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
const files=outputs(data,target);
for(const [file,value] of Object.entries(files)){
  if(!has(file)||!file.startsWith('week-'))continue;
  assert.equal(get(file),value,'Previously published observation changed in '+file+'. Investigate before publishing.');
}
if(current===target){
  if(target)for(const file of Object.keys(files)){
    assert.ok(has(file),'Published report missing '+file);
    if(file==='cumulative.csv'||file==='settlement.md')assert.equal(get(file),files[file]);
  }
  console.log(target===14?'Settlement complete. No further publications.':'Next cutoff',target<14?stamp(closes[target]):'');
}else if(process.argv.includes('--check'))throw Error('A publication is due.');
else{
  for(const [file,text] of Object.entries(files)){
    if(!has(file)||get(file)!==text)fs.writeFileSync(path.join(dir,file),text);
  }
  console.log('Prepared reports through',stamp(closes[target-1]));
}
