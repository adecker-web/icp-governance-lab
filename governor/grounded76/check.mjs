import source from './index.json' with {type:'json'};
import {route as prior,serialize as previous} from '../retrieval75/rank.mjs';
export const serialize=(tag,m)=>previous(tag,m).replace(/^SSGI75 /,'SSGI76 ');
export const refTable=source.ops.map(o=>{
 if(!o.route)return [];
 const [p,a,b,k]=o.route;
 return [[p,a,b,k],...o.fields.map(([f,line,name])=>[f,line,line,name])].map(([path,start,end,symbol])=>
  [source.revision,o.name,path,source.blobs[path],start,end,symbol].join('|'));
});
export function gate(signals,earlier,winner,position,reference,uncertain){
 const expected=Number.isSafeInteger(winner)&&Number.isSafeInteger(position)&&refTable[winner]?.[position];
 return prior(signals,earlier!==false||uncertain!==false||!expected||reference!==expected);
}
export function evidence(winner,position){
 const raw=refTable[winner]?.[position];
 if(!raw)return null;
 const [revision,operation,path,blob,start,end,symbol]=raw.split('|');
 return {raw,operation,revision,path,blob,symbol,start,end,
  url:'https://github.com/dfinity/ic/blob/'+revision+'/'+path+'#L'+start+(start===end?'':'-L'+end)};
}
