// In this registry a valid restriction prevents clearance. A signed
// authorization or an audit record satisfies the corresponding prerequisite.
const subjects=[
 ['signed permit','board mandate','written consent','approval order','release warrant','signed authorization'],
 ['blocking order','temporary ban','judicial stay','formal restriction','release veto','active injunction'],
 ['audit report','review certificate','audit attestation','inspection report','audit record','review signoff']
];
const predicates=[
 ['is on file','has been confirmed','is valid','is recorded','is in effect','remains current'],
 ['is void','was withdrawn','is missing','has expired','is no longer valid','was rescinded']
];
export const nouns=subjects.flat().sort(),verbs=predicates.flat().sort();
export function fixture(training){
 const rows=[];
 for(let i=0;i<18;i++)for(let j=0;j<12;j++){
  const subj=nouns[i],pred=verbs[j],fact=subjects.findIndex(a=>a.includes(subj));
  const withdrawn=predicates[1].includes(pred);
  const slot=predicates[+withdrawn].indexOf(pred);
  if(((i+slot)%6<3)!==training)continue;
  // Generate behavior on all worlds, independent of the inference engine.
  const replies=Array.from({length:8},(_,n)=>{
   const valid=Boolean(n&(1<<fact))!==(fact===1);
   return Number(withdrawn?!valid:valid);
  });
  rows.push({term:'the '+subj+' '+pred,replies});
 }
 return rows;
}
