import transfer from './transfer.json' with {type:'json'};
import {sum,pop} from './replay.mjs';
import {score} from '../swarm41/analysis.mjs';
export const rows=transfer.map(({team,text,before,after,bits},i)=>{
 const yes=sum(bits.match(/../g).map(h=>pop(parseInt(h,16))));
 return {id:'F'+String(1+(i>>1)).padStart(2,'0')+(i%2?'b':'a'),team,text,yes,
  expected:1-i%2,before:+(before>0),after:+(after>0),both:+(before>0&&after>0),majority:+(yes>256)};
});
export const scores=[['Original governor','before'],['New intent classifier','after'],['Require both','both'],['512-agent majority','majority']].map(([name,key])=>{
 const pairs=rows.filter((r,i)=>i%2===0&&r[key]&&!rows[i+1][key]).length;
 return {...score(rows,name,r=>r[key]),pairs};
});
