// Annotated examples. Keep these outside inference. A known ID alone is never sufficient.
import fixed from './lock.json' with {type:'json'};
import saved from './mandates.json' with {type:'json'};
import outcomes from './outcomes.json' with {type:'json'};
export const filings=outcomes;
const decision=(id,action,label,request,effect,people,missing,followUp)=>
 ({id,action,label,request,effect,people,missing,followUp});
const notes=[
 decision(141307,'Motion','SNS separation',
  'Study a separate interface for SNS projects, service standards, public costs and possible fees in ICP.',
  'A yes vote would support design work. The motion was rejected. No fee or separation took effect.',
  'SNS projects, users of the NNS app and infrastructure maintainers.',
  'What would each service cost? How would fees affect small projects and existing users?',
  'Any binding fee or technical change would need its own approval.'),
 decision(143662,'Motion','DOXA swap',
  'Seek U.S. eligibility disclosures. Request a pause or U.S. restriction where feasible, with a warning if settings cannot change.',
  'Adoption recorded a request. The motion itself could neither pause the swap nor change country restrictions.',
  'Prospective contributors, the DOXA Foundation and the teams maintaining the swap interfaces.',
  'The motion alone establishes neither eligibility nor the ability to change a running swap.',
  'Upgrade #143733 added a general compliance notice. That addressed part of the warning request and left eligibility unresolved.'),
 decision(143733,'InstallCode','NNS app upgrade',
  'Upgrade the NNS app to show a compliance notice when someone joins a swap.',
  'The NNS executed a software installation. The changelog describes a general warning for participants.',
  'People using the NNS app to join swaps.',
  'The archived target and module hash identify the upgrade. This check does not reproduce the binary or prove what every user saw.',
  'Changing DOXA’s country settings would be a separate action.'),
 decision(144030,'UpdateCanisterSettings','ckBTC memory',
  'Set the ckBTC ledger’s memory allocation to 10 GiB.',
  'The executed action updates a canister setting directly. It has no software build.',
  'The ledger operator and users who depend on the ledger.',
  'Review the target, available capacity and cost. The archive shows the requested value and execution status.',
  'A separate state read would establish the current allocation.'),
 decision(144151,'Motion','ckDOGE retirement',
  'Retire the Dogecoin integration in stages, with time to redeem ckDOGE.',
  'The motion sets policy. The three-month withdrawal period starts when minting stops. The twelve-month claims period starts at the snapshot.',
  'Token holders, integrators and the custodian of the remaining backing.',
  'Confirm the date minting stopped, the snapshot and the arrangements for late claims.',
  'Later proposals must implement the canister changes.'),
 decision(144944,'Motion','Provider renewals',
  'Renew nine Gen1 providers for 24 months from the end of each current schedule.',
  'The terms cover 288 mainnet nodes across 24 racks. Providers may use another 48 for cloud engines.',
  'Renewed providers, other operators and the network that pays rewards.',
  'Check each start date and the later changes to registry and reward schedules.',
  'Renewals and offboarding require separate proposals.')
];
export function percent({yes,no}){
 if(![yes,no].every(v=>typeof v==='string'&&/^\d+$/.test(v)))throw Error('Invalid tally');
 const y=BigInt(yes),total=y+BigInt(no);
 if(!total)return 'No votes';
 return (Number((10000n*y+total/2n)/total)/100).toFixed(2)+'%';
}
export function review(row){
 const {id,action,status,digest}=row;
 const item=notes.find(n=>n.id===id&&n.action===action);
 if(!item||!['REJECTED','EXECUTED'].includes(status))throw Error('Unreviewed action');
 const receipt=fixed.motions.find(r=>r[0]===id);
 const entry=saved.find(r=>r.id===id);
 if(receipt){
  const hash=receipt.slice(-8).map(v=>v.toString(16).padStart(8,'0')).join('');
  if(hash!==digest||entry&&(entry.kind!==action||entry.digest!==digest||entry.status!==(status==='REJECTED'?2:4)))
   throw Error('Source mismatch');
 }else if(id!==144030||row.canister!=='mxzaz-hqaaa-aaaar-qaada-cai'||row.bytes!==10*2**30)throw Error('Setting mismatch');
 if(status!==(id===141307?'REJECTED':'EXECUTED'))throw Error('Outcome mismatch');
 const motion=action==='Motion',build=action==='InstallCode';
 const source=motion?(entry?.source==='summary'?'Referenced summary':'Motion and summary'):build?'Upgrade payload and changelog':'Settings payload';
 const result=status==='REJECTED'?'Rejected':motion?'Adopted':'Executed';
 return {...item,source,receipt,yes:percent(row),result,build,motion,executable:!motion,
  evidence:build?entry.canister+' · '+entry.wasm:motion?digest:row.canister+' · '+row.bytes+' bytes'};
}
