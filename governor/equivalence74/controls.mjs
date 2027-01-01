// Rules written only from the development vocabulary. Default to Motion for unrecognized titles.
const patterns=[
 [/deregister known neuron/,'DeregisterKnownNeuron'],
 [/known neuron/,'RegisterKnownNeuron'],
 [/elect.*hostos/,'ReviseElectedHostosVersions'],
 [/elect.*guestos/,'ReviseElectedGuestosVersions'],
 [/hostos/,'DeployHostosToSomeNodes'],
 [/add.*api boundary/,'AddApiBoundaryNodes'],
 [/remove.*api boundary/,'RemoveApiBoundaryNodes'],
 [/api boundary/,'DeployGuestosToSomeApiBoundaryNodes'],
 [/unassigned nodes/,'DeployGuestosToAllUnassignedNodes'],
 [/replace.*node.*subnet/,'ChangeSubnetMembership'],
 [/subnet.*(replica version|guestos)|deploy.*guestos.*subnet/,'DeployGuestosToAllSubnetNodes'],
 [/subnet rental request/,'FulfillSubnetRentalRequest'],
 [/canister settings/,'UpdateCanisterSettings'],
 [/(upgrade|install).*canister/,'InstallCode'],
 [/publish.*sns.*wasm/,'AddSnsWasm'],
 [/creat.*sns/,'CreateServiceNervousSystem'],
 [/creat.*subnet/,'CreateSubnet'],
 [/authorize.*deploy/,'SetAuthorizedSubnetworks'],
 [/remove node operators/,'RemoveNodeOperators'],
 [/add.*node operator/,'AssignNoid'],
 [/node operator|no record/,'UpdateNodeOperatorConfig'],
 [/node provider/,'AddOrRemoveNodeProvider'],
 [/kyc/,'ApproveGenesisKyc'],
 [/updat.*subnet/,'UpdateConfigOfSubnet']
];
export const methods=['neural','plain','majority','exact','nearest','keyword','bayes'];
const argmax=a=>a.indexOf(Math.max(...a));
const words=a=>a.terms.filter(w=>!w.includes(' '));
export function baselines(t){
 const table=new Map(t.lessons.map(([i,y])=>[t.hashes[i],y]));
 const docs=t.labels.map(()=>0),total=docs.slice(),counts=t.labels.map(()=>new Map());
 const sets=t.lessons.map(([i,y])=>{
  docs[y]++;
  for(const j of t.lines[i].lexical){
   counts[y].set(j,1+(counts[y].get(j)??0));total[y]++;
  }
  return new Set(words(t.lines[i]));
 });
 return (line,name,digest)=>{
  const w=words(line);
  const similarity=sets.map(s=>{
   const n=w.filter(v=>s.has(v)).length;
   return n/(s.size+w.length-n);
  });
  // Multinomial naive Bayes over binary unigrams and bigrams with add-one smoothing.
  const scores=docs.map((n,k)=>Math.log((n+1)/(t.lessons.length+docs.length))+
    line.lexical.reduce((sum,j)=>sum+Math.log(((counts[k].get(j)??0)+1)/(total[k]+t.vocab.length)),0));
  return [argmax(t.counts),table.get(digest)??-1,t.lessons[argmax(similarity)][1],
   t.labels.indexOf(patterns.find(([re])=>re.test(name))?.[1]??'Motion'),argmax(scores)];
 };
}
