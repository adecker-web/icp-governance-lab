import {inputs as base,normal} from '../risk127/inputs.mjs';
import older from './older.json' with {type:'json'};
const [prefix,suffix]=base[0].prompts[0].split(base[0].note);
if(base.some(p=>prefix+p.note+suffix!==p.prompts[0]))throw Error('Different prompt');
export const inputs=older.cases.map(p=>{
 if(!normal(p.note)||base.some(x=>x.wasm===p.wasm||x.rev===p.rev||normal(x.note)===normal(p.note)))
  throw Error('Overlap with prior sample');
 return {...p,split:'test',prompts:[prefix+p.note+suffix]};
});
export const prompts=Array.from(new Set(inputs.map(p=>p.prompts[0])));
