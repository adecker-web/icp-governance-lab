// Typed syntax, predicted word meanings and an empirically recovered state table.
import {predicates} from '../scope57/logic.mjs';
const active=[1,2,5,8],states=[0,...active];
const flags=[10,12,5,3,8,14,4,11];
export function parse(text,map){
 if(typeof text!=='string'||text.length>3000||!/^[a-zA-Z |.\n]+$/.test(text))return null;
 const lines=text.split('\n');
 if(lines.length<2||lines.length>10)return null;
 const names=[],initial=[],steps=[];
 const get=(s,min,max)=>{
  const k=Object.hasOwn(map,s)?map[s]:null;
  return Number.isInteger(k)&&k>=min&&k<=max?k:null;
 };
 const command=s=>s.endsWith(' settlement')?active[get(s.slice(0,-11),0,3)]??null:null;
 for(const [i,line] of lines.entries()){
  if(!line.endsWith('.'))return null;
  const [head,...v]=line.slice(0,-1).split(' | ');
  const m=/^(Rule|Edit) ([a-z]{1,16})$/.exec(head);
  if(!m)return null;
  if(i<2){
   if(m[1]!=='Rule'||names.includes(m[2])||v.length!==1)return null;
   const a=command(v[0]);if(a===null)return null;
   names.push(m[2]);initial.push(a);
  }else{
   const target=names.indexOf(m[2]);
   if(m[1]!=='Edit'||target<0||v.length!==3)return null;
   const op=get(v[0],6,9),alt=command(v[1]),options=[];
   for(const [j,s] of predicates.entries())if(v[2].endsWith(' '+s)){
    const link=get(v[2].slice(0,-1-s.length),4,5);
    if(link!==null)options.push(flags[j]^(link===4?0:15));
   }
   if(op===null||alt===null||options.length!==1)return null;
   steps.push({target,op,alt,on:options[0]});
  }
 }
 return {names,initial,steps};
}
export const combined=pair=>pair[0]|pair[1];
export function transition(table,op,a,b){
 const x=states.indexOf(a),y=active.indexOf(b);
 if(table?.length!==80||!Number.isInteger(op)||op<6||op>9||x<0||y<0)return null;
 const t=table[(op-6)*20+x*4+y];
 return states.includes(t)?t:null;
}
export function execute(p,w,table,mode='ordered'){
 if(!p||!Number.isInteger(w)||w<0||w>3||!['ordered','none','last','backwards'].includes(mode))return null;
 const pair=p.initial.slice(),log=[pair.slice()];
 const steps=mode==='backwards'?p.steps.slice().reverse():p.steps;
 for(const [i,e] of steps.entries()){
  if(mode!=='none'&&(e.on>>w&1)&&
   (mode!=='last'||!steps.slice(i+1).some(s=>s.target===e.target&&(s.on>>w&1)))){
   const t=transition(table,e.op,pair[e.target],e.alt);
   if(t===null)return null;
   pair[e.target]=t;
  }
  log.push(pair.slice());
 }
 return log;
}
