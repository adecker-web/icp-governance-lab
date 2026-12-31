// Independent labels for controlled English. Only text and frozen phrase ranks
// reach the reader. An explicit formal source is used ONLY for evidence tests.
import {sentence} from './logic.mjs';
export function oracle(parts){
 let answer=0;
 for(let world=0;world<4;world++){
  const a=world===1||world===3,b=world>=2;
  const facts=[a,b,!a,!b,a&&b,a||b,!a&&b,a||!b];
  let permit=false,deny=false,duty=false,waive=false;
  for(const {k,link,p} of parts){
   if(link===4&&!facts[p]||link===5&&facts[p])continue;
   switch(k){
    case 0:permit=true;break;
    case 1:deny=true;break;
    case 2:duty=true;permit=true;break;
    case 3:waive=true;break;
    default:throw Error('Unknown command');
   }
  }
  answer+=(Number(permit)+2*deny+4*duty+8*waive)*16**world;
 }
 return answer;
}
export function corpus(lex,set){
 const words=lex.map(group=>group[set]),cmd=words.slice(0,4).flat(),links=words.slice(4).flat();
 const part=(i,j=null,p=null)=>({
  text:sentence(cmd[i],j===null?null:links[j],p),
  k:Math.floor(i/4),link:j===null?null:4+Math.floor(j/4),p
 });
 const rows=[];
 function add(kind,...parts){
  rows.push({kind,text:parts.map(z=>z.text).join('\n'),key:oracle(parts)});
 }
 for(let i=0;i<16;i++){
  add('simple',part(i));
  for(let j=0;j<8;j++){
   const p=(i%4+j)%8,first=part(i,j,p);
   add('guarded',first);
   // Rotate commands and condition shapes, including overlapping and disjoint rules.
   const r=Math.floor(i/4);
   const next=4*((r+j)%4)+(i+1+Math.floor(j/4))%4;
   const other=(j+3+i%4)%8;
   add('paired',first,part(next,other,j%4===0?p:(p+1+r)%8));
  }
 }
 return rows;
}
