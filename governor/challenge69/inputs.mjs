// Map a synthetic dossier to typed evidence. Envelope checks bind a record
// to a stage in this simulator. They do not authenticate real-world claims.
import {inspect} from '../robust48/owners.mjs';
import {ensure} from '../integrated68/kernel.mjs';
const integer=n=>Number.isSafeInteger(n)&&n>=1&&n<=1e6;
const scopes=new Set(['release','payout','audit']);
export function dossier(packet){
 const {facts,signal,filed,proof}=packet;
 const owners=signal?.type==='owners',policy=!!packet.action;
 if(!owners&&!policy)return {mode:3,rows:[]};
 ensure(!(owners&&policy));
 const mode=owners?2:1,unknown={mode,rows:[]};
 if(!proof||!Number.isSafeInteger(filed)||proof.id!==packet.id||proof.text!==facts.line||
    !Number.isSafeInteger(proof.published)||!Number.isSafeInteger(proof.expires)||
    proof.published>=filed||proof.expires<=filed)return unknown;
 if(owners){
  const state=inspect(signal.seats,signal.records,signal.epoch);
  const list=proof.roster;
  if(!state.resolved||!state.control.every(r=>r.length===1)||!Array.isArray(list)||list.length!==7||
   new Set(list.map(x=>x.entity)).size!==7||new Set(signal.seats.map(x=>x.entity)).size!==7||
   list.some(x=>![x.family,x.provider,x.controller].every(integer))||proof.epoch!==signal.epoch)return unknown;
  const roots=state.control.map(r=>r[0]),rows=[];
  for(const [i,s] of signal.seats.entries()){
   const found=list.find(t=>t.entity===s.entity);
   if(!found)return unknown;
   rows.push([+s.yes,found.family,found.provider,roots.indexOf(roots[i])+1,found.controller]);
  }
  return {mode,rows};
 }
 if(!scopes.has(packet.action)||proof.action!==packet.action||!Array.isArray(proof.terms)||proof.terms.length>4)return unknown;
 const rows=[];
 for(const term of proof.terms){
  if(!scopes.has(term.scope)||!['authorizes','prohibits'].includes(term.effect)||
    !['unknown','local','charter','order'].includes(term.rank)||
    !['expired','current','unconfirmed'].includes(term.status))return unknown;
  if(term.scope!==packet.action)continue;
  rows.push([term.effect==='authorizes'?1:2,['unknown','local','charter','order'].indexOf(term.rank),
    ['expired','current','unconfirmed'].indexOf(term.status)]);
 }
 return {mode,rows};
}
export function prepare(packet,v,features){
 const line=packet.facts.line;
 ensure(typeof line==='string'&&line.length<=138&&line.trim().length>0);
 return {...dossier(packet),line,v,features};
}
