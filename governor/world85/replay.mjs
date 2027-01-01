// The locked planning inputs are separate from the labels used to score a schedule.
import {advise,inspect,resume,simulate,total,choices} from './plan.mjs';
import {packet,evidence} from './scenario.mjs';
import archive from './archive.json' with {type:'json'};
import lock from './lock.json' with {type:'json'};
import report from './report.json' with {type:'json'};

export const checks=['Fresh evidence','Earlier hold','Earlier deferral','Expired observation',
 'Competing work','Missing check','Changed GuestOS'];
export const variants=['As planned','Swap edits','Remove backup'];

export function replay(index,policy,branch,condition=0){
 const [i,j,settings,ids]=lock.cases[index];
 const pair=archive.pairs[i],x=packet(pair,settings,policy);
 const world=inspect(x),plan=advise(x);
 if(i*4+j!==index || plan[0][0]!==1 || plan[0][1]!==2 ||
    plan[1][0]!==plan[2][0] || ids[policy].some((v,k)=>v!==plan[0][4+k]))
  throw Error('The draft differs from the commitment');
 const draw=report.shocks[index],z=branch??draw;
 const observation=evidence(x,plan,z),[header]=observation;
 switch(condition){
  case 0:break;
  case 1:header[3]=1;break;
  case 2:header[3]=2;break;
  case 3:header[2]=121;break;
  case 4:header[4]=1;break;
  case 5:header[5]=14;break;
  case 6:observation[2]=[observation[2][0]+1];break;
  default:throw Error('Unknown evidence condition');
 }
 const continuation=resume(x,observation);
 const charges=pair.labels.map(v=>v*10000);
 function score(schedule){
  const weeks=simulate(world,schedule,z,charges);
  const spend=total(weeks,8),burn=total(weeks,9);
  return {weeks,spend,burn,net:spend-burn,served:total(weeks,6),missed:total(weeks,7),
   loss:total(weeks),out:total(weeks,4)};
 }
 const selected=plan[1+z];
 const alternatives=[selected,selected.map(v=>v<2?1-v:v),selected.map(v=>v===2?4:v)].map(score);
 const losses=ids.map(v=>score(choices[v[z]]).loss);
 return {pair,settings,world,x,plan,observation,continuation,z,draw,alternatives,losses};
}

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export async function compareLab(lab,view){
 const {x,plan,observation,continuation}=view;
 const [a,b]=await Promise.all([lab.advise([x]),lab.resume([[x,observation]])]);
 if(!same(a,[plan])||!same(b,[continuation]))throw Error('Responses differ');
}
