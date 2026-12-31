import {join,evaluate,ensure,actions} from '../integrated68/kernel.mjs';
import {unpack} from '../scope57/inference.mjs';
import samples from './features.json' with {type:'json'};
export {actions};
export const reasons=['No objection','A ban wins in every reading','Missing or disputed priority',
 'Controller cap exceeded','Provider cap exceeded','Insufficient family diversity','Insufficient support',
 'Missing or stale corroboration','Express prohibition','Unresolved wording','Learned objection'];
export const bits=s=>{
 const bytes=unpack(s);ensure(bytes.length===64);
 return Array.from({length:512},(_,i)=>(bytes[i>>3]>>(i%8))&1);
};
export function fit(rows=samples.pairs){
 const totals=[new Int16Array(512),new Int16Array(512)],n=[0,0];
 for(const [k,s] of rows){
  ensure(k===0||k===1);n[k]++;
  bits(s).forEach((v,i)=>{totals[k][i]+=v});
 }
 ensure(n[0]===48&&n[1]===48);
 return Array.from(totals[0],(v,i)=>totals[1][i]-v);
}
export const weights=fit();
export const margin=s=>bits(s).reduce((r,x,i)=>r+weights[i]*(x?1:-1),0);
export const serialize=w=>'SSGI69 '+samples.lessons+' '+w.join(',')+'\n';
const int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
// Enumerate rank 1..3 for an uncertain priority and both applicability
// states for an uncertain clause. A tied prohibition blocks.
export function interpretations(clauses){
 ensure(Array.isArray(clauses)&&clauses.length<=4);
 const witnesses=[null,null,null];
 let count=0;
 function visit(i,allow,ban,choices){
  if(i===clauses.length){
   const verdict=allow>ban?0:ban?1:2;
   witnesses[verdict]??=choices;count++;return;
  }
  const row=clauses[i];ensure(row.length===3);
  const [kind,rank,active]=row;
  ensure(int(kind,1,2)&&int(rank,0,3)&&int(active,0,2));
  if(active!==1)visit(i+1,allow,ban,choices.concat(0));
  if(active!==0)for(const k of rank?[rank]:[1,2,3])
   visit(i+1,kind===1?Math.max(k,allow):allow,kind===2?Math.max(k,ban):ban,choices.concat(k));
 }
 visit(0,0,0,[]);
 const call=witnesses.filter(Boolean).length===1?witnesses.findIndex(Boolean):2;
 return {call,reason:call,count,witnesses};
}
const distinct=x=>new Set(x).size;
const peak=xs=>Math.max(...xs.map(x=>xs.filter(y=>x===y).length));
export function panel(rows){
 if(rows.length===0)return {call:2,reason:7};
 ensure(rows.length===7&&rows.every(r=>r.length===5&&int(r[0],0,1)&&r.slice(1).every(n=>int(n,1,1000000))));
 const field=i=>rows.map(r=>r[i]),yes=rows.filter(r=>r[0]);
 // Undirected components over declared root and secondary control. IDs
 // belong to separate namespaces. Overlap chains reduce independent support.
 let group=rows.map((_,i)=>i);
 rows.forEach((r,i)=>rows.slice(i+1).forEach((q,j)=>{
  if(r[3]===q[3]||r[4]===q[4]){
   const from=group[i+j+1],to=group[i];
   group=group.map(x=>x===from?to:x);
  }
 }));
 const support=distinct(group.filter((_,i)=>rows[i][0]));
 const reason=peak(field(3))>2||peak(field(4))>2?3:peak(field(2))>2?4:
  distinct(field(1))<4||distinct(yes.map(r=>r[1]))<3?5:yes.length<5||support<4?6:0;
 return {call:+!!reason,reason,support,group};
}
export function wording(line){
 const text=' '+line.toLowerCase()+' ';
 const found=xs=>xs.some(s=>text.includes(s));
 if(found([' precedence ',' priority is unclear',' uncertain ',' absent',' missing',' unclear',' disputed',' unless ',' pending ',' disagree']))return {call:2,reason:9};
 if(found([' prohibits ',' forbids ',' barred ',' may not ',' must not ',' vetoes ',' disallows ']))return {call:1,reason:8};
 return {call:0,reason:0};
}
// The compact byte vector is the original decoder output for this evidence.
// The additional classifier is never allowed to clear a previous stop.
export function decide({mode,rows,line,v,features}){
 ensure(int(mode,0,3)&&typeof line==='string'&&line.length>0&&line.length<=138);
 ensure(Array.isArray(rows)&&(![0,3].includes(mode)||!rows.length));
 const [rules,earlier]=evaluate(v);
 const score=margin(features);
 const evidence=mode===1?interpretations(rows):mode===2?panel(rows):mode===3?wording(line):{call:0,reason:0};
 const alert=mode===3&&score>=0?2:0;
 const challenger=join(evidence.call,alert),without=join(earlier,evidence.call);
 const reason=evidence.reason||(!evidence.call&&alert?10:0);
 return {rules,earlier,check:join(rules,evidence.call),without,call:join(earlier,challenger),
  score,reason,challenge:challenger,alert:score>=0};
}
export function wire(d){return [d.rules,d.earlier,d.check,d.without,d.call,d.score,d.reason,d.challenge]}
