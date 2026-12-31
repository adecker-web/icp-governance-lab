import {verifyPanel} from '../guard39/ballots.mjs';
import ballots from '../guard39/ballots.json' with {type:'json'};
import anchor from '../guard39/anchor.json' with {type:'json'};
import {run} from '../guard39/replay.mjs';
import {verify} from '../guard39/receipt.mjs';
import first from '../guard39/receipt.json' with {type:'json'};
import followup from './recoveries.json' with {type:'json'};
import {opening,scenarios,settle,unanimous,checkRequest,ballot,issuanceLimit,spendingLimit} from '../guard39/policy.mjs';
const need=(ok,t)=>{if(!ok)throw Error(t)};
// Explicit human mapping to read-only tools. No raw instruction is passed to a ledger.
export async function investigate(){
 const study=await run();
 const [panel,a,b]=await Promise.all([verifyPanel(ballots,anchor.round,study),verify(first,study,true),verify(followup,study,true)]);
 need(a.complete&&b.complete&&a.stamp<b.stamp&&a.events.every((x,i)=>!x||b.events[i]?.at===x.at),'Lost or stale restoration');
 const count=b.events.filter(Boolean).length;
 const redemption=scenarios[5],{state,request,groups}=redemption;
 const one=settle(state,request,groups,unanimous),two=settle(one.next,request,groups,unanimous);
 need(one.accepted&&!two.accepted&&two.issue===7&&two.next.every((v,i)=>v===one.next[i]),'Ticket replay');
 const over=scenarios[27],delta=over.state[1]+over.request[3]-spendingLimit;
 need(delta===1&&checkRequest(over.state,over.request,over.groups)===8,'Spending cap');
 const blocking=Array.from({length:8},(_,k)=>k).find(k=>!ballot(unanimous.map((v,i)=>i<k?2:v)).passes);
 const [,,minted,owed]=opening;
 need(panel.verifiedOperators===1&&!panel.binding&&blocking===3&&count===2,'Incorrect scope');
 return [
  ['G14','Ticket replay','The simulated nICP ticket redeems '+request[3].toLocaleString('en-US')+' ICP once. Its second presentation leaves every balance unchanged.'],
  ['G18','Common control',panel.keys+' signing keys belong to a rehearsal with one declared operator. Independent ownership is unproven.'],
  ['G28','Blocking power','Any '+blocking+' absent seats block a five-vote quorum. One operator controls all seven here.'],
  ['G30','Payment ceiling','The fixture rejects a provider bill that would exceed the annual spending limit by '+delta+' ICP.'],
  ['G33','Release trace',panel.ballots+' original signatures match. Two certified snapshots preserve the earlier restoration and show '+count+' restored copies in the later snapshot.'],
  ['G38','Issuance margin','The example year starts this review at '+minted.toLocaleString('en-US')+' ICP issued. Reserving '+owed.toLocaleString('en-US')+' for earned claims leaves '+(issuanceLimit-minted-owed).toLocaleString('en-US')+' ICP below the example ceiling. Actual network year-to-date issuance remains unverified here.']
 ];
}
