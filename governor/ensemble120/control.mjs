// Count linked canisters conservatively. Distinct controller keys cannot prove distinct owners.
import departments from '../swarm41/departments.json' with {type:'json'};
export function groups(rows){
 const seen=new Set(),sets=[];
 for(const [id,controllers] of rows){
  if(typeof id!=='string'||!id||seen.has(id)||!Array.isArray(controllers)||!controllers.length||
     controllers.some(x=>typeof x!=='string'||!x))throw Error('Incomplete controller record');
  seen.add(id);
  const keys=new Set(controllers),ids=[id];
  for(let j=sets.length-1;j>=0;j--){
   const group=sets[j];
   if([...group.keys].some(k=>keys.has(k))){
    ids.push(...group.ids);for(const k of group.keys)keys.add(k);sets.splice(j,1);
   }
  }
  sets.push({keys,ids});
 }
 if(!sets.length)throw Error('No observations');
 return sets.map(g=>g.ids.sort()).sort((a,b)=>a[0].localeCompare(b[0]));
}
export async function review(){
 const {HttpAgent,StatePaths}=await import('@icp-sdk/core/agent');
 const {Principal}=await import('@icp-sdk/core/principal');
 const agent=await HttpAgent.create({host:'https://icp-api.io'});
 if(new Set(Object.values(departments)).size!==7)throw Error('Department list changed');
 const readings=await Promise.all(Object.entries(departments).map(async([name,id])=>{
  const canisterId=Principal.fromText(id),p=StatePaths.canisterControllers(canisterId);
  const {values}=await agent.readState({canisterId},{paths:[p]});
  return [name,values.get(p).map(k=>k.toText())];
 }));
 return {departments:readings.length,controllerGroups:groups(readings),independentOwnership:'unverified'};
}
if(import.meta.main)console.log(JSON.stringify(await review()));
