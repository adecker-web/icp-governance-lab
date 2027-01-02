import {createHash} from 'node:crypto';
import {Principal} from '@icp-sdk/core/principal';
import assert from 'node:assert/strict';
export const hash=s=>createHash('sha256').update(s).digest('hex');
export const routes=['Read motion only','Measure SNS coverage','Reconcile the linked swap','Price the renewal'];
export const regions={'United States':'North America,US',Canada:'North America,CA',Switzerland:'Europe,CH',Belgium:'Europe,BE',Germany:'Europe,DE',Japan:'Asia,JP'};
export function plan(filing){
 const {text,summary}=filing;
 const body=/refer to the summary/i.test(text)?summary.split(/^## Executive summary/im)[0]:text;
 if(/\b(?:service[- ]fee|cost models?)\b/i.test(body)&&/\bSNS\b/.test(body)&&/design process|exploration/i.test(body))return {kind:1};
 if(/\bswap\b/i.test(body)&&/counsel|eligibility/i.test(body)){
  const links=[...summary.matchAll(/NNS proposal \[(\d+)\]\(https:\/\/dashboard\.internetcomputer\.org\/proposal\/(\d+)\), creating the [^\n.]+ SNS/gi)];
  if(links.length===1&&links[0][1]===links[0][2])return {kind:2,link:Number(links[0][1])};
 }
 if(/renew/i.test(body)&&/\btype1\.1\b/i.test(body)&&/mainnet/i.test(body)){
  const months=Number(body.match(/for (\d+) months/i)?.[1]);
  const providers=summary.split('\n').map(l=>l.split('|').map(w=>w.trim())).filter(c=>c.length===8&&c[2].startsWith('\x60')).map(c=>{
   const id=c[2].slice(1,-1),places=c[3].split(/, */).map(x=>regions[x]);
   const slots=Number(c[4].split(' ')[0]),nodes=Number(c[5]),spare=Number(c[6]);
   const prefix=id.slice(0,5);
   assert.equal(Principal.fromText(id).toText(),id);
   assert(places.length&&places.every(Boolean)&&nodes>0&&slots===nodes+spare&&slots%14===0&&nodes*14===slots*12);
   assert(body.includes('('+prefix+') '+nodes));
   return {id,places,slots,nodes};
  });
  assert(providers.length>0&&providers.length<=64&&months>0&&months<=60&&summary.includes('for '+months+' months'));
  assert.equal(new Set(providers.map(p=>p.id.slice(0,5))).size,providers.length);
  return {kind:3,months,providers};
 }
 return {kind:0};
}
