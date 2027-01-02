import assert from 'node:assert/strict';
import {sources} from '../risk127/run.mjs';
import {extract,checkClaim} from '../risk127/claims.mjs';
import {roles} from '../risk127/inputs.mjs';
let matches=0,holds=0;
for(const p of sources.inputs.filter(p=>p.split==='test')){
 const d=sources.interfaces.find(t=>t.id===p.id);
 const guess=extract(p.evidence,sources.predictions.find(t=>t[0]===p.id)[2]);
 const result=checkClaim(p,d,JSON.parse(JSON.stringify(guess)));
 if(result===1)matches++;else if(result===0)holds++;
 const correct={source:p.evidence,canister:roles[p.role-1]};
 for(const bad of [null,{},extract(p.evidence,[1,1,0,0,0,0]),{...correct,source:'wrong'},
  {...correct,approve:true},{...correct,canister:'execute'}])
  assert.equal(checkClaim(p,d,bad),0);
 assert.equal(checkClaim(p,{...d,after:null},correct),0);
 assert.equal(checkClaim(p,{...d,after:{file:p.oldWasm}},correct),-1);
}
assert.throws(()=>extract('x',[1,1,1,1,0,NaN]));
assert.equal(matches+holds,33);
console.log('One-field suggestions checked against the filing and release evidence.',matches,'matched and',holds,'held');
