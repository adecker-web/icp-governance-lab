// Supplemental diagnostics, added after scoring. No new fit or primary selection.
import assert from 'node:assert/strict';
import {save} from './io.mjs';
import {run,describe,day,step} from './model.mjs';
import {keyOf} from '../transitions77/history.mjs';
import requests from '../transitions77/requests.json' with {type:'json'};
import cases from './cases.json' with {type:'json'};
const index=new Map(requests.map(r=>[r.id,r]));
const loss=(r,i)=>((r.p[i]-r.y[0]*10000)**2+(r.p[5+i]-r.y[1]*10000)**2)/2e8;
const delta=r=>loss(r,1)-loss(r,0);
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
function omit(key){
 const groups=Map.groupBy(cases,r=>key(r,index.get(r.id)));
 const drops=Array.from(groups.keys(),k=>mean(cases.filter(r=>key(r,index.get(r.id))!==k).map(delta)));
 return {groups:groups.size,positive:drops.filter(x=>x>0).length,low:Math.min(...drops),high:Math.max(...drops),
  equalWeight:mean([...groups.values()].map(rows=>mean(rows.map(delta))))};
}
function delayed(c,h){
 const p=[[h,0],...c.packet.slice(1)],b=describe(run(p)),f=c.packet[2];
 let before=c.packet[1];
 for(const [at,...edit] of c.packet.slice(4)){
  if(at>h*day/24)break;
  before=step(before,edit)??before;
 }
 assert.equal(Number(before.join()!==c.packet[1].join()),b[2].stale);
 const down=b[2].applied&&f[0]===0&&before[0]===f[1]&&before[1]===f[2]&&before[2]>f[3];
 return {id:c.id,stale:b[2].stale,down:!!down,from:down?before[2]:null,to:down?f[3]:null,
   diverges:b[1].seven.join()!==b[2].seven.join(),blocked:b[2].blocked};
}
const delays=[1,6,12,24,48,72,168].map(h=>{
 const a=cases.map(r=>delayed(r,h)),down=a.filter(x=>x.down);
 return {h,stale:a.filter(x=>x.stale).length,down:down.length,endDiff:down.filter(x=>x.diverges).length,
  moreBlocked:down.filter(x=>x.blocked).length,records:h===24?a.filter(x=>x.stale):undefined};
});
const sensitivity={key:omit((c,q)=>q.kind+' '+keyOf(q)),week:omit((c,q)=>Math.floor(q.filed/604800)),
 family:omit((c,q)=>q.kind==='members'?q.args.subnet_id:q.args.replica_version_id??q.args.new_replica_version_id),
 wins:cases.filter(x=>delta(x)>0).length,ties:cases.filter(x=>delta(x)===0).length,losses:cases.filter(x=>delta(x)<0).length,delays};
console.log({...sensitivity,delays:delays.map(({records,...item})=>item)});
save('sensitivity',sensitivity);
