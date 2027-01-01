// Stipulated voting prerequisites in a simulated process, with no live grant.
const names=[
 ['authorization','clearance','audit completion'],
 ['a signed permit','removal of the stay','a completed review'],
 ['formal consent','release of the hold','a finished audit'],
 ['signed approval','a cleared bar','an audit report'],
 ['approval in writing','clearance of the restriction','a final review']
];
const pairs=[[0,1],[0,2],[1,2]];
function annotation(h,x,form){
 if(h<3)return form?x[h]+' alone is required':'require only '+x[h];
 if(h===11)return form?'any two or all three checks suffice':'require at least two of the three checks';
 const all=h<7,items=(h===6||h===10)?x:pairs[(h-(all?3:7))].map(i=>x[i]);
 if(form)return (all?'require all of ':'require at least one of ')+items.join(', ');
 return (all?'require ':'allow ')+items.join(all?' and ':' or ');
}
export function corpus(){
 const rows=[];
 for(let h=0;h<12;h++){
  for(let i=0;i<8;i++){
   const begin=['For this release, ','For the request, ','For the update, ','Under the policy, '][i>>1];
   rows.push({text:begin+annotation(h,names[i>>1],i%2)+'.',h,train:true});
  }
  for(let i=0;i<2;i++)rows.push({text:'For the transfer, '+annotation(h,names[4],i)+'.',h,train:false});
 }
 return rows;
}
if(import.meta.main)console.log(JSON.stringify(corpus()));
