// Run from governor/ with public review packets only. The seven existing
// departments receive the usual derived features. Forecast reads are anonymous.
import {readFileSync as read} from 'node:fs';
import {infer} from '../gen51/run.mjs';
import {adviser} from './reviewer.mjs';
export async function review(rows){
 const session=await adviser();
 const output=infer(rows).map((result,i)=>{
  const {forecast,...call}=session.attach(rows[i],result);
  return call;
 });
 return {mode:'Phase 63 advisory',active:false,forecast:session.forecast,output};
}
if(import.meta.main)console.log(JSON.stringify(await review(JSON.parse(read(0,'utf8')))));
