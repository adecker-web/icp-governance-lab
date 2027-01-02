import {names} from './revision.mjs';
import {operation} from './score.mjs';
export function gradeSecond(rows,key){
 if(!rows.length||rows.length!==key.length)throw Error('Nonmatching key');
 return rows.map((r,i)=>{
  if(r[0]!==key[i][0]||i>0&&rows[i-1][0]>=r[0])throw Error('Unpaired filing');
  if(r.length!==14||!r.slice(10).every(k=>Number.isSafeInteger(k)&&k>=0&&k<names.length))throw Error('Unknown output');
  return [...r,names.indexOf(operation(key[i]))];
 });
}
