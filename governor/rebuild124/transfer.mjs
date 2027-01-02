// This second comparison is exploratory relative to the original protocol.
// The training examples and decision threshold are fixed before reading new files.
import {train} from './reader.mjs';
export function fit(programs,filings,releases){
 const all=[],consistent=[];
 for(const p of programs){
  if(p.id>139000)continue;
  const role=filings.find(r=>r.id===p.id).role;
  const sample={role,exports:p.exports};
  all.push(sample);
  if(p.revision===releases.find(r=>r.id===p.id).revision&&p.source===p.service&&p.source)consistent.push(sample);
 }
 if(all.length!==28||consistent.length!==27)throw Error('Unexpected training cohort');
 const first=train(all),second=train(consistent);
 return names=>[...first(names),second(names)[1]];
}
export function transfer(sample,files,programs,filings,releases){
 const classify=fit(programs,filings,releases);
 if(sample.length!==6||new Set(sample.map(r=>r.revision)).size!==6||
   sample.some(r=>releases.some(x=>x.revision===r.revision))||files.length!==36)throw Error('Check release selection');
 return files.map(({revision,role,exports:names},index)=>{
  const r=sample[Math.floor(index/6)];
  if(r.revision!==revision||role!==1+index%6)throw Error('Unexpected release slot');
  return [r.id,role,...(names===null?[0,0,0,0]:classify(names)),Number(names!==null)];
 });
}
