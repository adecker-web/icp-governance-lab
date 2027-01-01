// An intentionally closed grammar. Consume the whole line. Unknown text
// can request evidence but cannot become an implicit permission.
import {dictionary} from './fit.mjs';
import {ensure} from '../integrated68/kernel.mjs';
export function canonical(line){
 ensure(typeof line==='string'&&line.trim()&&line.length<=138&&!/[\x00-\x1f]/.test(line));
 const body=line.replace(/^(?:Memo|Ruling) [0-9]{1,9}\. (?=[A-Za-z])/,'');
 return body;
}
const verbs=new Map(dictionary);
const positive='(?:grant|permit|license|approval|consent|resolution|permission|clearance|authorization|mandate|waiver)';
const negative='(?:ban|bar|veto|injunction|suspension|restriction|embargo|prohibition|moratorium|block)';
const object='(?:the |an? )?(?:original |standing |prior |existing |initial |final )?('+positive+'|'+negative+')';
const agent='(?:the )?(?:court|authority|panel|agency|board|tribunal|council|committee|judge|chair|regulator|new article|minister)';
const active=new RegExp('^'+agent+' (?:has |had )?([a-z]+(?: [a-z]+)??) '+object+'(?: on the operation)?$');
const passive=new RegExp('^'+object+' (?:is|was|has been|had been) ([a-z]+(?: [a-z]+)?)(?: by '+agent+'| on reconsideration)?$');
const fixed=new RegExp('^'+object+' (stands|survives|remains in effect|remains in force|is in force|is active|has expired|is inactive)(?: after reconsideration)?$');
const retained=new RegExp('^'+agent+' left '+object+'(?: on the operation)? intact$');
const lane=name=>+new RegExp('^'+negative+'$').test(name);
const operation=(noun,verb)=>[lane(noun),verbs.get(verb)??0];
function parse(s){
 let a=fixed.exec(s);
 if(a)return [lane(a[1]),['has expired','is inactive'].includes(a[2])?2:1];
 a=passive.exec(s);
 if(a)return operation(a[1],a[2]);
 a=retained.exec(s);
 if(a)return operation(a[1],'retained');
 a=active.exec(s);
 if(a)return operation(a[2],a[1]);
 if(/^(the board voted in favor|the board granted leave( and the last signer concurred)?|the (rider|final order) permits the (move|change)|the addendum and main text both give the go-ahead|(the release|final execution) (may|can) go ahead)$/.test(s))return [0,1];
 if(/^(the last signer vetoes the plan|the one required signature was withheld|the final order forbids the move|the transfer is still barred by law)$/.test(s))return [1,1];
 if(s==='the transfer is no longer barred by law')return [1,2];
 // Context only. Does not grant authorization on its own.
 if(s==='the vote is final'||s==='nobody withheld consent'||s==='publication is complete'||s==='nearly everyone consented')return null;
 return [2,0];
}
export function readLine(body){
 if(!/^[a-zA-Z ,.-]+$/.test(body))return [[2,0]];
 const clauses=body.toLowerCase().replace(/\.$/,'').replace(/,? and then /g,'. then ').split(/\. +/);
 if(!clauses.length||clauses.length>5)return [[2,0]];
 const used=new Set(),state=[];
 for(const raw of clauses){
  const text=raw.replace(/^(?:later|then|afterwards|subsequently),? /,'');
  const row=parse(text);
  if(row===null)continue;
  if(!row[1]){state.push([2,0]);continue}
  // Adjacent claims in the same lane cannot silently supersede one
  // another. Require a temporal cue, except for repeated literal status.
  if(used.has(row[0])&&text===raw&&!(row[1]===1&&state.filter(t=>t[0]===row[0]).every(t=>t[1]===1)))state.push([2,0]);
  used.add(row[0]);state.push(row);
 }
 return state.length?state:[[2,0]];
}
