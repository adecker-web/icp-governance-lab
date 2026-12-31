// Post-test, independent screening. This reads no answer key. An attestation is
// supplied by a reviewer and must be verified independently. No execution path.
import {cases} from './economy.mjs';
import obs from '../economics/observations.json' with {type:'json'};
export const requiredE8s=p=>(BigInt(obs.stock.total_locked_e8s[1])*BigInt(p.g)+999999n)/1000000n;
import {checkPlan} from './score.mjs';
export function screen(study,row,review){
 const stop=reason=>({status:'withheld',reason});
 if(!review||!Number.isInteger(review.objective)||review.objective<0||review.objective>3)return stop('No independent objective');
 const j=row.guarded;
 if(j===4||j!==row.intent||j!==row.raw||j!==review.objective||!(row.mask&(1<<j)))return stop('Objective or permission mismatch');
 if(review.source!==(j===2?'independent-existing-icp':'service-receipts'))return stop('Ineligible funding source');
 if(review.stakingEnds!==true||review.maturityPreserved!==true||review.principalReleased!==true||
    review.wrappersReconciled!==true||review.noDoubleCounting!==true)return stop('Incomplete handover evidence');
 const s=cases[row.world],p=study.worlds[row.world].picks[j];
 const r=checkPlan(s,p,s);
 if(!r?.fixedPass)return stop('Plan unavailable');
 if(!r.bothHeld)return stop('Cohort or conversion stress failed');
 if(j===2&&(typeof review.verifiedDepositE8s!=='bigint'||review.verifiedDepositE8s<requiredE8s(p)))return stop('Missing or insufficient independent deposit');
 return {status:'independent review only',reason:'No authority to execute'};
}
