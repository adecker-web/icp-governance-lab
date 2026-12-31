import {settled,periods} from './audit.mjs';
import {csv} from '../ledger32/score.mjs';
export const labels={type4:'Adopted',type4_1:'Nano',type4_2:'Standard',type4_5:'Dense','type4_1+type4_2':'Mixed'};
export function blocksCsv(k){
 const byBlock=new Map(periods[k].flatMap(r=>r.blocks.map(n=>[n,labels[r.type]])));
 return csv([['Cycles ledger block','UTC','Class','Destination','Cycles','Fee cycles'],...settled.rows.filter(r=>byBlock.has(r[0]))
  .map(([n,t,k,v,f])=>[n,new Date(t*1000).toISOString(),byBlock.get(n),k,v,f])]);
}
