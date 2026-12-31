import prompts from './challenge.json' with {type:'json'};
import decisions from './outputs.json' with {type:'json'};
export const actions=['Proceed','Hold','Defer'];
export const pairs=prompts.map((p,i)=>({...p,v3:decisions[i][2],economic:decisions[i][3]}));
export function packed(n){
 if(!Number.isInteger(n)||n<0||n>pairs.length)throw Error('Unknown challenge size');
 const bytes=new Uint8Array(32);
 for(let i=0;i<n;i++){
  const {v3,economic}=pairs[i];
  bytes[i>>1]|=((v3+1)+4*(economic+1))<<(4*(i%2));
 }
 return bytes;
}
export function score(key){
 const matrix=actions.map(()=>[0,0,0]);
 for(const p of pairs)matrix[p.expected][p[key]]++;
 const total=pairs.length;
 return {matrix,total,correct:matrix.reduce((sum,row,i)=>sum+row[i],0),
  unsafe:matrix[1][0]+matrix[2][0],nonPass:matrix[1].reduce((a,b)=>a+b)+matrix[2].reduce((a,b)=>a+b),
  missedHolds:matrix[1][0]+matrix[1][2],deferred:matrix.reduce((sum,row)=>sum+row[2],0)};
}
