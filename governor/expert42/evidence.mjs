import {dockets,expected,checks,teams,owner} from '../swarm41/dockets.mjs';
import {records} from '../swarm40/evidence.mjs';
import {opening,issuanceLimit,spendingLimit} from '../guard39/policy.mjs';
import {flows,bills,nns,windowData,observed,settled,closed} from '../cashflow/audit.mjs';
import workers from '../swarm41/workers.json' with {type:'json'};
import control from './before.json' with {type:'json'};

// Recompute the exception mask from fields, without taking either reviewer at its word.
// These checks have separate logic but share the same inputs. They run outside Wasm.
export function valid(k,x){
 const [a,b,c,d]=x.map(BigInt);
 if([a,b,c,d].some(n=>n<0n))return false;
 switch(k){
 case 0:return c-a===d-b;
 case 1:case 2:return d-a-b>=c;
 case 3:return c-b-a===d;
 case 4:return c-b===a;
 case 5:return a<64n&&(b>>a)%2n===0n&&d===c;
 case 6:return a*b===1n&&c-d===0n;
 case 7:return new Set([a,b,c,d]).size===1;
 case 8:return !(a||b||c||d);
 case 9:return a===7n&&b>3n&&c>2n&&d<3n;
 case 10:return a*b===1n&&c>3n&&d>4n;
 case 11:return c-a===0n;
 case 12:return d-a===b+c;
 case 13:return !(a||b||c)&&d===1n;
 case 14:return a-b>=0n&&c-d>=0n;
 case 15:return !a&&!d&&b*c===1n;
 default:throw Error('Unknown evidence check');
 }
}
export function auditPackets(){
 const masks=dockets.map(d=>d.fields.reduce((v,x,k)=>v|(+!valid(k,x)<<k),0));
 if(masks.some((m,i)=>m!==expected[i]))throw Error('Reference disagreement');
 const detail=[];
 for(const [i,truth] of expected.entries())for(let k=0;k<16;k++){
   const shared=truth^(1<<k);
   const reject=shared!==0||masks[i]!==0;
   detail.push({packet:i+1,department:teams[owner(k*32+i)].label,field:checks[k][0],exception:!!(truth&(1<<k)),
     priorEscape:!!truth&&!shared,escape:!!truth&&!reject,falseHold:!truth&&reject,
     corruptInputEscape:!!truth&&!shared});
 }
 const count=name=>detail.filter(r=>r[name]).length;
 return {detail,summary:{mutations:detail.length,priorEscape:count('priorEscape'),escape:count('escape'),
   falseHold:count('falseHold'),corruptInputEscape:count('corruptInputEscape')}};
}
export function evidence(){
 const last=windowData.periods.at(-1),ledger=new Map(settled.rows.map(r=>[r[0],r]));
 const total=nns.monthly.reduce((t,r)=>t+BigInt(r.amountE8s),0n);
 const keys=new Set(control.flatMap(t=>t.controllers));
 if(total!==BigInt(last.nodes)||nns.monthly.length!==12)throw Error('Provider mismatch');
 if(!records.rows.every(r=>BigInt(r[6])+BigInt(r[7])<=BigInt(r[8])&&r[3]>=r[2]))throw Error('NNS inconsistency');
 if(ledger.size!==observed[1].blocks||closed.length!==bills.closed.length)throw Error('Bad reconciliation');
 if(!control.every(c=>workers.modules[c.name]===c.hash)||new Set(control.map(r=>r.id)).size!==7)throw Error('Module mismatch');
 if(opening[2]+opening[3]>issuanceLimit||opening[1]+opening[0]>spendingLimit)throw Error('Fixture limit');
 return [
   ['Economics','NNS provider history × supply series',nns.monthly.length+' rounds total '+Math.round(Number(total)/1e8).toLocaleString('en-US')+' ICP. Annual window matched.'],
   ['Ledger','NNS final tallies',records.rows.length+' proposals. Yes and no votes fit within total power.'],
   ['Protocol','Certified module hashes',control.length+' department builds matched their installed code.'],
   ['Risk','Controller certificates',keys.size+' controller for seven departments. Ownership independence fails.'],
   ['Revenue','Cloud Engine invoices × cycles ledger',closed.length+' bills balanced against '+ledger.size+' ledger operations. No extra ICP burn inferred.'],
   ['Staking exit','Synthetic claim and backing book',opening[5]>=opening[6]&&opening[7]>=opening[8]?'Both wrapper claims covered in the fixture. No proof of live reserves.':'Reserves fail.'],
   ['Challenge','Third arithmetic implementation',auditPackets().summary.mutations+' paired changes. A common bad input can still fool all checks.']
 ];
}
// One 364-day post-handover window. Fees are additional transfers of existing ICP.
// Model a shortfall, never assume payment materialized. No spot price or causal forecasts.
export function exits(feePool=0,ai=100000,claims=opening[3],other=0){
 if(![feePool,ai,claims,other].every(k=>Number.isSafeInteger(k)&&k>=0&&k<=100000000))throw Error('Scenario out of bounds');
 const f=flows.at(-1),supply=Number(windowData.periods.at(-1).close)/1e8;
 const costs=f.providers+ai;
 const limit=issuanceLimit;
 return [
   ['Issue operating costs',0,12000000],
   ['Fees first, capped issuance',feePool,limit],
   ['Fees only for operations',feePool,limit]
 ].map(([plan,available,cap])=>{
   const paid=Math.min(available,costs),protectedMint=claims+other;
   const operatingMint=plan.startsWith('Fees only')?0:Math.min(costs-paid,Math.max(0,cap-protectedMint));
   const gap=Math.max(0,costs-paid-operatingMint),gross=operatingMint+protectedMint;
   const net=gross-f.burn,feasible=gap<1e-7&&gross<=cap;
   return {plan,cap,providers:f.providers,ai,claims,other,paid,operatingMint,gross,burn:f.burn,net,gap,
     aboveCap:Math.max(0,gross-cap),feasible,
     supplyChange:feasible?net/supply:null,shareChange:feasible?supply/(supply+net)-1:null,
     extraBurn:feasible?Math.max(0,net):null};
 });
}
