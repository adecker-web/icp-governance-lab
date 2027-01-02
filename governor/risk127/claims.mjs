// An explicit boundary for the reader's single proposed field. No free-form
// output, confidence claim or instruction can enter the program checks.
import {program} from './gate.mjs';
import {roles} from './inputs.mjs';
export function extract(noteDigest,scores){
 if(!Array.isArray(scores)||scores.length!==6||!scores.every(Number.isSafeInteger))
  throw Error('Six signed scores required');
 const candidates=roles.filter((_,i)=>scores[i]===Math.max(...scores));
 return {source:noteDigest,canister:candidates.length===1?candidates[0]:null};
}
export function checkClaim(p,change,claim){
 const verified=program(p,change,p.wasm);
 if(verified!==1)return verified;
 if(!claim||Object.keys(claim).sort().join(',')!=='canister,source'||
    !roles.includes(claim.canister)||claim.source!==p.evidence)return 0;
 return claim.canister===roles[p.role-1]?1:0;
}
