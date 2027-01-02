import filings from './filings.json' with {type:'json'};
import programs from '../rebuild124/programs.json' with {type:'json'};
import audit from '../rebuild124/results.json' with {type:'json'};
import {methods} from '../watch125/changes.mjs';
export const names=['Root','Governance','Ledger','Swap','Archive','Index'];
export const inputs=filings.rows.map(r=>{
 const before=filings.prior.find(b=>b.digest===r.prior);
 const after=programs.find(b=>b.id===r.id);
 const {added,removed,interfaceChanged}=methods(before,after,r.excerpt);
 const signed=a=>a.map(x=>x.split(' ').at(-1)).join(', ');
 const delta=(added.length?' Added: '+signed(added):'')+(removed.length?' Removed: '+signed(removed):'');
 const match=audit.files.find(a=>a[0]===r.id)[6];
 const split=r.id>=139000?'test':match===1?'fit':'control';
 const literal=names.flatMap((name,i)=>new RegExp('\\b'+name+'\\b','i').test(r.excerpt)?[i+1]:[]);
 const prompt='Which SNS component? A Root, B Governance, C Ledger, D Swap, E Archive, F Index. Evidence: '+r.excerpt;
 return {...r,added,removed,interfaceChanged,match,split,literal:literal.length===1?literal[0]:0,
  prompts:[prompt+' Answer:',prompt+delta.slice(0,112)+' Answer:']};
});
export const prompts=[...new Set(inputs.flatMap(p=>p.prompts))];
