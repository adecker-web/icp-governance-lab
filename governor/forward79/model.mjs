import model from './model.json' with {type:'json'};
export const types=['GuestOS','Partial rollout','Rollout endpoint','Membership'];
export const horizons=model.horizon;
export const hard=k=>[0,10000,0,10000][k];
export function rates(k){
 const a=model.groups[k];
 return [...a.slice(1,5).map(n=>Math.floor(10000*n/a[0])),Math.floor(10000*a[6]/a[5])];
}
export function prior(k){
 const r=model.groups[k];
 return [...r.slice(1,5).map(v=>Math.floor(10000*(1+v)/(r[0]+2))),Math.floor(10000*(r[6]+1)/(r[5]+2))];
}
export const init=()=>Array.from({length:8},()=>Array(7).fill(0));
export function estimate(c,k,flag){
 const r=c[2*k+Number(flag)];
 return prior(k).map((base,j)=>Math.floor((base*model.prior+10000*r[j===4?6:j+1])/(model.prior+r[j===4?5:0])));
}
export function learn(c,k,flag,timing,v){
 const r=c[2*k+Number(flag)];
 if(timing){r[0]++;for(let i=0;i<4;i++)r[i+1]+=v[i]}
 else{r[5]++;r[6]+=v[0]}
}
export const line=(...xs)=>xs.join('|')+'\n';
export const opening=(tag,t)=>line('SSGI79',tag,t,model.close,model.anchor)+types.map((_,i)=>line('B',i,prior(i),rates(i))).join('');
export const stamp=t=>new Date(1000*t).toISOString().slice(0,19).replace('T',' ')+' UTC';
export function guard(signals,prior,overlap){
 if(signals?.includes(1))return 1;
 return signals?.length===10&&[...signals].every(x=>x===0)&&prior===false&&overlap===false?0:2;
}
