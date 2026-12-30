export const names=['Routine','Policy','Execution','Resource limits','State','Network'];
export const checks=['Smoke test','Access check','Execution replay','Boundary test','Restore test','Load test'];
export const actions=['Proceed','Hold','Defer'];
export const labs=['Regression probes','Differential','Adaptive','Stateful','Peer tests'];
export const fields=['Globals','Functions','Custom sections','Exported functions','Total exports','Export name bytes'];
export function reduced(a,b){
 for(const caps of [a,b])if(!Array.isArray(caps)||caps.length!==6||!Array.from(caps).every((v,k)=>Number.isSafeInteger(v)&&v>=0&&v<=4294967295&&(v>0||k%2===0)))throw Error('Incomplete source limits');
 return fields.map((_,i)=>i).filter(i=>b[i]>0&&(b[i]<a[i]||i===4&&a[i]===0));
}
export function packet(x){
 const {start,target,passed,failed,tests,line}=x;
 if(![start,target,passed,failed].every(i=>Number.isSafeInteger(i)&&i>=0)||start>=target||target>10000||
    passed>100000||failed>100000||!Array.isArray(tests)||tests.length!==5||!Array.from(tests).every(v=>[0,1,2].includes(v))||
    typeof line!=='string'||!line.trim()||[...line].length>138||/[\x00-\x1f]/.test(line))throw Error('Invalid review facts');
 const tight=reduced(x.before,x.after);
 const runs=tests.includes(1)?'different':tests.includes(2)?'missing':'matched';
 return {text:line,context:'Fleet '+start+' to '+target+' bp. Subnet runs '+passed+' ok, '+failed+' failed. Limits '+(tight.length?'tighter':'unchanged')+'. Tests '+runs+'.'};
}
// Added after the first 72-case evaluation. Count the original result separately.
export const unresolved=line=>/unresolved regression|outstanding regression|unfixed regression|known regression|regression remains|regression still open/.test(line.toLowerCase());
export function enforce(x,v,warning=true){
 packet(x);
 if(!Array.isArray(v)||v.length!==7||v.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>[5,5,2,255,255,255,224][i])||!v[6])throw Error('Invalid decoder result');
 const reducedLimits=reduced(x.before,x.after);
 const stops=reducedLimits.map(k=>fields[k]+' limit tightened to '+x.after[k]);
 if(x.failed)stops.push('Earlier subnet failure');
 x.tests.forEach((r,j)=>{if(r===1)stops.push(labs[j]+' flagged a difference')});
 const missing=x.tests.flatMap((r,j)=>r===2?[labs[j]]:[]);
 if(warning&&unresolved(x.line))stops.push('Release note flags a possible unresolved regression');
 const raw=actions[v[2]],call=stops.length?'Hold':missing.length?'Defer':raw;
 const reason=stops.length?stops.join(' · '):missing.length?'Missing evidence from '+missing.join(', '):
   raw==='Proceed'?'All mandatory checks passed and the model recommended proceeding.':
   raw==='Hold'?'The model requested a hold. Investigate the release change.':'The model requested additional evidence.';
 return {raw,call,reason,stops,missing,domain:names[v[0]],check:checks[v[1]]};
}
