// Supplemental reading for the public reviewer. These links do not vote or change the frozen score.
const proposal=id=>'https://dashboard.internetcomputer.org/proposal/'+id;
const forum='https://forum.dfinity.org/t/';
export const documents=[
 {name:'NNS proposal types',url:'https://docs.internetcomputer.org/references/nns-proposal-types/',note:'A motion records a policy preference. Check for a separate executable change.'},
 {name:'Registry transition code',url:'https://github.com/dfinity/ic/blob/268b728a18514a7b532c329559dfe8287ec89664/rs/registry/canister/src/mutations/do_update_standard_engine_replica_version.rs',note:'Keeping the same two versions permits a rollback. A change to the pair requires a settled starting state.'},
 {name:'Governance and voting',url:'https://docs.internetcomputer.org/concepts/governance/',note:'Check how a proposal redistributes authority, including powers to change the model or the rules.'},
 {name:'Network economics',url:'https://docs.internetcomputer.org/concepts/network-economics/',note:'Read the reward pool, actual distributions, accrued maturity and ledger supply separately.'}
];
export const precedents=[
 {name:'#144987 · Rollback',url:proposal(144987),note:'Executed after the prior deployment reached 40%. A permitted reversal can still warrant an abstention.'},
 {name:'#144977 · Split fleet',url:proposal(144977),note:'The release pair changed before the current deployment settled. The action failed.'},
 {name:'#144991 · Starting version',url:proposal(144991),note:'The requested starting release differed from the version left after rollback. The action failed.'},
 {name:'#144944 · Provider renewal',url:proposal(144944),note:'A balanced rack allocation does not resolve questions about common operators or geography.'},
 {name:'#145769 · Staged rollout',url:proposal(145769),note:'The proposal cites one subnet and one revision. Check other subnets before supporting a continuation.'}
];
export const discussions=[
 {name:'Staking and AI governance',url:forum+'end-nns-staking-and-wind-down-nicp-and-cicp-here-s-what-icp/1076829',note:'The proposal to end rewards raises questions about accrued maturity, withdrawal rights and replacement authority.'},
 {name:'Incentives and spam',url:forum+'dfinity-foundation-s-vote-on-governance-proposal-80970-spam-proposal-and-86639-temperature-check/16156/1',note:'A discussion of how changing proposal incentives could affect spam and participation.'},
 {name:'Gen1 node renewal',url:forum+'the-way-forward-for-gen1-nodes-mainnet-needs-and-cloud-engine-opportunities/75574',note:'Discussion referenced by motion #144944. Consider capacity and provider diversity together.'}
];
export function related(x){
 if(x.engine)return [documents[1],...precedents.slice(0,3)];
 const c=Number(x.card);
 if(c===6||c===7||c===12)return [documents[2],documents[3],...discussions.slice(0,2)];
 if(c===8)return [documents[0],precedents[3],discussions[2]];
 if(c<=3||c===11)return [documents[0],precedents[4]];
 return [documents[0],documents[2]];
}
export function history8(csv){
 const [header,...lines]=csv.trim().split('\n').map(s=>s.split(','));
 if(lines.length!==62)throw Error('Incomplete replay');
 return lines.map(line=>{
   const {id,phase7,raw,control,hybrid,outcome}=Object.fromEntries(header.map((k,i)=>[k,line[i]]));
   if(!/^\d+$/.test(id)||!['Support','Reject','Abstain'].includes(hybrid))throw Error('Bad replay');
   return {id,phase7,raw,control,hybrid,outcome};
 });
}
