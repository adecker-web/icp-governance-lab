import book from './records.json' with {type:'json'};
export const roles=['Governance','Registry','Root','Cycles Minting','Node Rewards','SNS-Wasm'];
const prompt=s=>'Which Internet Computer canister changed? A Governance B Registry C Root D Cycles Minting E Node Rewards F SNS-Wasm. Notes: '+s+' Answer:';
export const normal=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const earlier=book.cases.filter(p=>p.id<143000);
export const inputs=book.cases.map(p=>{
 const seen=earlier.some(e=>e.rev===p.rev||e.wasm===p.wasm||normal(p.note)===normal(e.note));
 const split=!normal(p.note)?'empty':p.id<143000?'fit':seen?'overlap':'test';
 return {...p,split,prompts:[prompt(p.note)]};
});
export const prompts=Array.from(new Set(inputs.map(p=>p.prompts[0])));
