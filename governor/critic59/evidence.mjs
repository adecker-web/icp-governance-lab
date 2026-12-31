// Each nibble represents one clause at one fixed setting of the facts.
// A source can report only an individual bit of that contribution.
import {authorizes,fields} from '../scope57/logic.mjs';
const effects=[0,1,2,5,8];
export function domain(n){
 if(n===1)return effects.slice();
 if(n===2)return effects.flatMap(a=>effects.map(b=>a+16*b));
 throw Error('Unsupported clause count');
}
export const allow=t=>authorizes((t&15)|(t>>4));
export function verifier(archive){
 if(!Array.isArray(archive)||archive.length!==2)throw Error('Missing policy');
 const plans=archive.map(({states,limit,policy},i)=>{
  if(states.join()!==domain(i+1).join()||!Number.isSafeInteger(limit)||limit<1||limit>24)throw Error('Wrong domain');
  const lookup=new Map(policy.map(([a,b,d,p])=>[a*33554432+b,[d,p]]));
  if(lookup.size!==policy.length)throw Error('Repeated state');
  return {states,limit,lookup};
 });
 return function open(n,proposals=[]){
  if(![1,2].includes(n))throw Error('Unsupported rule');
  const {states,limit,lookup}=plans[n-1];
  if(!proposals.every(x=>states.includes(x)))throw Error('Outside domain');
  // Only priority can depend on the advisory readings. All possibilities survive initially.
  const priority=Array.from({length:4*n},(_,i)=>i);
  const dissent=j=>proposals.slice(1).filter(x=>((x^proposals[0])>>j)&1).length;
  priority.sort((a,b)=>dissent(b)-dissent(a)||a-b);
  let live=states.map((t,i)=>({t,i,e:0})),used=0;
  function status(){
   const yes=live.find(c=>allow(c.t)),no=live.find(c=>!allow(c.t));
   const result=live.length===0?'invalid':!no?'grant':!yes?'block':'hold';
   if(result!=='hold')return {result,size:live.length,used,yes:yes?.t,no:no?.t};
   const k=live.reduce((v,c)=>v+(2**c.i)*(c.e?1:33554432),0);
   const rule=lookup.get(k);
   if(!rule||!(rule[0]>0&&rule[0]<=limit-used))throw Error('Missing or overlong policy');
   const j=priority.find(q=>rule[1]>>q&1);
   if(j===undefined)throw Error('No separating question');
   return {result,size:live.length,used,j,remaining:rule[0],yes:yes.t,no:no.t};
  }
  function reply(j,bit){
   const ask=status();
   if(ask.result!=='hold'||j!==ask.j||![0,1].includes(bit)){
    live=[];return status();
   }
   used++;
   live=live.map(c=>({...c,e:c.e+(((c.t>>j)&1)^bit)})).filter(c=>c.e<=1);
   return status();
  }
  return {status,reply,limit};
 };
}
export const describeQuestion=j=>'Does clause '+(1+(j>>2))+' '+fields[j%4]+'?';
// A separate simulator owns the true effects. The verifier never receives the answer key.
export function simulate(open,n,truth,proposals=[],wrong=-1,max=Infinity){
 if(!domain(n).includes(truth))throw Error('Unsupported truth');
 const q=open(n,proposals),steps=[];
 let s=q.status();
 while(s.result==='hold'&&steps.length<max){
  const j=s.j,bit=((truth>>j)&1)^Number(steps.length===wrong);
  s=q.reply(j,bit);
  steps.push([j,bit,s.size]);
 }
 return {steps,...s};
}
