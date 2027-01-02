// At UTC day t, train on windows ending strictly before t. Incoming
// predictions cannot yet see the day t+30 label. All balances are virtual.
const div=(x,y)=>Math.floor(x/y);
export function market(burn){
 const rows=[],loss=[0,0,0];
 let positives=0,closed=0;
 for(let t=30;t<burn.length;t++){
  if(t>60){
   const [start,...p]=rows[closed++];
   const y=Number(burn[start+30]-burn[start]>burn[start]-burn[start-30]);
   positives+=y;
   for(let j=0;j<3;j++)loss[j]+=(p[j]-10000*y)**2;
  }
  const surge=burn[t]-burn[t-7]>burn[t-7]-burn[t-14];
  const p=[5000,div(10000*(1+positives),2+closed),surge?6500:3500];
  const w=loss.map(l=>div(1e12,1e8+l));
  const mixed=div(w.reduce((s,v,i)=>s+v*p[i],0),w.reduce((s,v)=>s+v,0));
  rows.push([t,...p,mixed,closed,...w]);
 }
 return rows;
}
