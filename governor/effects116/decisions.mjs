// The three advisory cases are distinct from interventions with observed payout rules.
// Adoption changes the mandate. Each modeled alternative requires a separate decision.
import {price,summary} from '../evidence115/model.mjs';
import previous from '../evidence115/records.json' with {type:'json'};
import {timing} from './model.mjs';
export function evaluate(records){
 const get=id=>records.motions.find(m=>m.id===id);
 const sns=get(141307),request=get(143662),renewal=get(144944);
 const {inputs,fields}=summary(previous);
 const [opened,committed]=fields[0].slice(1,3);
 const [,start,end,buyers,gross]=records.swap;
 if(sns.status!==2||request.status!==4||renewal.status!==4||end<=start||start<=request.at)throw Error('Review changed outcomes');
 const launch=timing(start-request.at,request.decided-request.at);
 const [,,full,[,quote,floor]]=fields;
 const half=price(inputs,12,quote,floor);
 return [
  {id:sns.id,observed:'Rejected',adopt:'Request a design study of SNS separation and fees.',
   reject:'Leave the proposed study without this mandate.',
   alternative:'Commission a cost audit before considering a fee.',
   evidence:{opened,committed,directFeeChange:0},missing:'The vote did not set a fee. A budget, payer list and retention effects remain unknown.'},
  {id:request.id,observed:'Adopted',adopt:'Request disclosure and conditional safeguards. A pause requires a separate action.',
   reject:'Leave this specific disclosure request without an NNS mandate.',
   alternative:'Set a review deadline before launch and flag any schedule that cannot meet it.',
   evidence:{launch,buyers,gross},missing:'The swap data cannot establish U.S. participation, compliance or losses prevented.'},
  {id:renewal.id,observed:'Adopted',adopt:'Recommend 24 months for 288 mainnet nodes, subject to implementing proposals.',
   reject:'Leave renewal to other proposals. Rejection would not itself offboard the nodes.',
   alternative:'Renew for 12 months and reassess capacity before extending.',
   evidence:{full:full.slice(0,3),half:half.slice(0,3)},missing:'Historical payments cannot establish future renewal spending. Replacement costs and capacity value remain open.'}
 ];
}
