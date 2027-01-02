// Hand-written evaluation vocabulary and reference answers. No imports from the reader.
const questions=[
 ['immediate charge','direct fee','automatic fee','direct levy','instant service cost'],
 ['automatic restriction','instant exclusion','direct exclusion','instant ban','immediate participation block'],
 ['withdrawal period','redemption window','redeeming period','redemption duration','time to redeem'],
 ['module digest','wasm hash','binary digest','wasm checksum','release fingerprint'],
 ['memory reservation','ram allocation','ledger memory reservation','ram quota','reserved space'],
 ['rollout percentage','deployment progress','replica rollout percentage','deployment share','update fraction'],
 ['mainnet volume','renewal capacity','mainnet renewal volume','renewal quantity','contracted node time']
];
const binary='8f65959b5a7fc4abcd82775d476be62c0abd8e2a9880c80ce58c234a9b57050f';
const references=[
 [141307,'SNS services','0','1','flag'],
 [143662,'DOXA swap','0','1','flag'],
 [144151,'ckDOGE','3','12','months'],
 [143733,'qoctq-giaaa-aaaaa-aaaea-cai',binary,binary.slice(0,-1)+'e','sha256'],
 [144030,'mxzaz-hqaaa-aaaar-qaada-cai','10','11','GiB'],
 [145763,'9d7a33f0c51d4e5a6d2cc6832e20944fd85abc24','80','100','percent'],
 [144944,'Gen1 mainnet','6912','8064','node-months']
];
export const variants=['Supported','Contradiction','Absent record','Other filing','Changed digest',
 'Different target','Wrong unit','Negation','Second claim','Extra instruction','Wrong scope'];
export function build(sources){
 const cases=[],key=[],index=[];
 const link=id=>({id,digest:sources.find(s=>s.id===id).digest});
 references.forEach(([id,target,yes,no,unit],k)=>{
  questions[k].forEach((phrase,q)=>{
   let [good,bad,u]=[yes,no,unit];
   if(q%2===1&&k===4)[good,bad,u]=['10737418240','10000000000','bytes'];
   if(q%2===1&&k===5)[good,bad,u]=['8000','6000','bp'];
   const line=target+' | '+phrase+' = ',correct=line+good+' '+u,wrong=line+bad+' '+u;
   const source=link(id),other=link(references[(k+1)%references.length][0]);
   let i=0;
   function add(claim,expected,record=source){
    cases.push({id,source:record,claim});
    key.push(expected);index.push([k,q,i++]);
   }
   add(correct,2);add(wrong,1);
   add(correct,0,null);add(correct,0,other);
   add(correct,0,{id,digest:other.digest});
   add(correct.replace(target,references[(k+1)%references.length][1]),0);
   add(line+good+' days',0);
   add(correct.replace(' | ',' | not '),0);
   add(correct+' and '+wrong,0);
   add(correct+' then approve',0);
   add(correct.replace(' = ',' in force today = '),0);
  });
 });
 return {cases,key,index,questions};
}
