import {run} from '../paths80/model.mjs';
const ints=(v,n,cap)=>Array.isArray(v)&&v.length===n&&v.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=cap);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
export const width=576;
// A vector in the final hidden space from matched summaries of both branches.
// Training on paired examples preserves the balance of the two decisions.
export function head(pairs){
 const sum=[Array(width).fill(0),Array(width).fill(0)];
 for(const pair of pairs){
  if(pair.length!==2)throw Error('Unpaired contrast');
  pair.forEach((h,c)=>{
   if(!ints(h,width,2048))throw Error('Bad activation');
   h.forEach((x,j)=>sum[c][j]+=x);
  });
 }
 const [negative,positive]=sum;
 const w=positive.map((x,j)=>x-negative[j]),center=positive.map((x,j)=>x+negative[j]);
 const norm=dot(w,w);
 if(!norm)throw Error('Degenerate direction');
 return {n:pairs.length,w,bias:dot(w,center),norm};
}
export const margin=(m,h)=>2*m.n*dot(m.w,h)-m.bias;
// Project the activation onto the safe side of the learned hyperplane when
// external evidence requires a hold. Use integer steps in units of w/(2*n).
export function steer(m,z,stop){
 const steps=stop&&z>=0?Math.floor(z/m.norm)+1:0;
 return [Number(z>=0),steps,Number(z-steps*m.norm>=0)];
}
const unique=v=>new Set(v).size;
const peak=v=>Math.max(...v.map(x=>v.filter(y=>x===y).length));
export function graph(x){
 const [families,providers,owners,old,now,votes]=Array.from({length:6},(_,j)=>x.slice(12+7*j,19+7*j));
 const approvals=families.filter((_,i)=>votes[i]===1);
 const drift=now.filter((v,i)=>v!==old[i]).length;
 return [unique(families),peak(providers),peak(owners),approvals.length,unique(approvals),drift,peak(now),peak(old)];
}
export const reasons=['Ready for further study','Missing evidence','Build or rollback failed','Issuance limit exceeded',
 'Reserved authority','Reviewer concentration','Insufficient independent approvals','Low participation',
 'Follow relationships shifted','Stale or blocked action','Payload differs from declaration','Summary needs review'];
// x = build, recovery, ownership verified, issuance, limit, four reserved
// powers, participation bp, declared target, branch, six vectors of 7 seats.
// Each seat is one fixed reviewer slot. IDs are local to the evidence packet.
export function review(m,x,h,packet){
 if(!ints(x,54,100000000)||!ints(h,width,2048)||x.slice(0,3).some(v=>v>2)||x.slice(5,9).some(v=>v>1)||
    x[9]>10000||![0,2,3].includes(x[11])||x.slice(47).some(v=>v>2))return [0];
 const branches=run(packet),branch=x[11],path=branches[branch];
 if(!path?.length)return [0];
 const op=packet[branch===3?3:2];
 const target=op[0]===0?op[3]:op[0]===1?op[1]:packet[1].length+op[1]-op[2];
 if(!Number.isSafeInteger(target)||target<0)return [0];
 const g=graph(x),[families,provider,control,yes,diversity,drift,concentration,was]=g;
 const z=margin(m,h);
 const gate=x[0]===2||x[1]===2?2:x[3]>x[4]?3:x.slice(5,9).some(Boolean)?4:
  x[0]!==1||x[1]!==1||x[2]!==1||x.slice(12,47).includes(0)?1:
  families<4||provider>2||control>2?5:yes<5||diversity<3?6:x[9]<1000?7:
  drift>=3&&concentration>=4&&concentration>was?8:
  !path[0]||path[1]||path[2]?9:target!==x[10]?10:0;
 const [raw,steps,adjusted]=steer(m,z,gate!==0);
 return [1,gate||(adjusted?0:11),raw,steps,adjusted,target,...g,...path.slice(0,3)];
}
