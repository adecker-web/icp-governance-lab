import {fit as team,predict as warn} from '../recall109/model.mjs';
const yes=p=>p>=5000;
const uint=n=>Number.isSafeInteger(n)&&n>=0&&n<=4294967295;
const scheduled=t=>t===0||t===21600;

// A generalist warning can trigger inspection but supplies no local contrast.
function inspect(base,x){
 if(!Array.isArray(x)||x.length!==15||!uint(x[13])||!x[13]||!uint(x[14])||x[14]<=x[1])return;
 const a=warn(base,x.slice(0,13));
 if(!a[0])return;
 const minority=a[6]>0&&2*a[6]<=a[5];
 const pooled=a[14];
 let mask=0,local=pooled;
 if(minority&&a[4]!==2)for(let i=16;i<a.length;i+=6){
  if(a[i+5]&&(yes(x[3])?a[i+4]<pooled:a[i+4]>pooled)){
   mask=a[i];local=a[i+4];
  }
 }
 return {a,minority,pooled,mask,local};
}
export function fit(train,archive,split){
 const base=team(train,split);
 if(archive.length>46)throw Error('Too many lessons');
 const seen=new Set();
 const memory=archive.map(r=>{
  const x=r.slice(0,15),y=r[15],id=x[13],t=x[1],s=inspect(base,x),key=id+'/'+t;
  if(!s||r.length!==16||!scheduled(t)||![0,1].includes(y)||seen.has(key)||
    train.some(row=>row[1]>=x[14]-t))throw Error('Invalid or duplicate lesson');
  seen.add(key);
  // id, target, category, step, original, components, dissenter, observed
  return [id,x[14]+86400,x[0],t,x[3],x[6],s.mask,y];
 });
 return [[base.length],...base,...memory];
}
export function evidence(model,x,{tolerance=25,band=1000,delay=0,omit=0}={}){
 const [cue,t,,p,,,k]=x,high=yes(p),id=x[13],now=x[14];
 const earlier=model.slice(model[0][0]+1).filter(r=>r[0]!==id&&r[0]!==omit&&r[1]+delay<now&&
   r[2]===cue&&r[3]===t&&yes(r[4])===high);
 const near=earlier.filter(r=>100*Math.abs(r[5]-k)<=tolerance*Math.max(1,r[5],k));
 const close=near.filter(r=>Math.abs(p-r[4])<=band);
 return {earlier,near,close};
}
// A guard is evaluated on the memory channel alone before the two
// corrections are combined. A review flag alone cannot reverse a call.
export function protect(p,cap,floor,expert,history,n,bad){
 const high=yes(p);
 const move=d=>Math.max(floor,Math.min(cap,p+(high?-1:1)*Math.min(2500,d)));
 const candidate=move(Math.max(expert,history));
 const veto=yes(candidate)!==high&&(bad<2||bad*2<=n||yes(move(history))===high);
 return [veto?(high?5000:4999):candidate,candidate,Number(veto)];
}
export function predict(model,x,options={}){
 const base=model.slice(1,1+model[0][0]),s=inspect(base,x);
 if(!s)return [0];
 const {a,minority,mask,pooled,local}=s;
 const [,t,cap,p,floor]=x,high=yes(p);
 const {earlier,near,close}=evidence(model,x,options);
 const wrong=r=>!!r[7]!==high;
 const attempts=earlier.filter(r=>mask&&r[6]===mask);
 const trials=attempts.length,help=attempts.filter(wrong).length;
 const errors=near.filter(wrong).length,n=close.length,bad=close.filter(wrong).length;
 const status=!scheduled(t)?5:a[4]===2?4:Number(minority)+2*Number(errors>0);
 const enabled=status<4;
 const mean=Math.floor((2*p+10000*(high?n-bad:bad))/(n+2));
 const diff=Math.abs(local-pooled);
 const expert=enabled&&options.expert!==false?
  Math.floor(options.fixed?diff/2:diff*(help+1)/(trials+2)):0;
 const history=enabled&&options.history!==false&&n>=2&&bad>0?Math.max(0,high?p-mean:mean-p):0;
 const [q,candidate,veto]=protect(p,cap,floor,expert,history,n,bad);
 return [1,cap,q,p,status,mask,help,trials,near.length,errors,n,bad,mean,expert,history,
   candidate,veto,pooled,local,a[2],a[5],a[6]];
}
