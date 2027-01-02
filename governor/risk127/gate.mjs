// -1 conflict, 0 insufficient support, 1 consistent on the supplied checks.
// Consistency is a review label only. No call path here submits anything.
export function decide(a,p,c,r){
 if(![a,p,c].every(x=>[-1,0,1].includes(x))||![0,1].includes(r))return [];
 const base=[a,p,c].includes(-1)?-1:a&&p&&c?1:0;
 return [base,base===1&&!r?0:base];
}
export function control(graph,signers,needed){
 if(!Number.isSafeInteger(needed)||needed<2||!Array.isArray(signers)||signers.length<needed)return 0;
 if(new Set(signers).size!==signers.length)return -1;
 // Conservative rule. Count a signer only if every upstream path is known.
 // Any shared root among the submitted signers invalidates the independence claim.
 const roots=new Set();
 function visit(x,path){
  if(typeof x!=='string'||!x||path.has(x)||!Object.hasOwn(graph,x)||path.size>=32)return null;
  const node=graph[x];
  if(typeof node==='string'&&node.length)return new Set([node]);
  if(!Array.isArray(node)||!node.length)return null;
  const result=new Set();
  for(const next of node){
   const group=visit(next,new Set([...path,x]));
   if(!group)return null;
   for(const r of group)result.add(r);
  }
  return result;
 }
 let unknown=false;
 for(const s of signers){
  const group=visit(s,new Set());
  if(!group){unknown=true;continue}
  for(const r of group){if(roots.has(r))return -1;roots.add(r)}
 }
 return unknown?0:1;
}
export const boards=[
 {a:['u'],b:['v'],u:'A',v:'B'},
 {a:['u'],b:['v'],u:'A',v:'A'},
 {a:['u'],b:['v'],u:['z'],v:['y','z'],y:'B',z:'A'},
 {a:['u'],b:['v'],u:'A'},
 {a:['u'],b:['v'],u:'A',v:['b']}
];
const match=(v,e)=>v==null||e==null?0:JSON.stringify(v)===JSON.stringify(e)?1:-1;
export function motion(m,value,execution=false){
 if(execution)return -1;
 return match(value,m.expected);
}
export function program(p,d,requested){
 if(!p.declared||d.id!==p.id)return -1;
 if(!requested||!d.after?.file)return 0;
 if(requested!==d.after.file||requested!==p.wasm)return -1;
 if(!d.before?.file||!p.oldWasm||!d.delta)return 0;
 return match(d.before.file,p.oldWasm);
}
// Integer budget invariants for simulated activity. A gap in the measurements
// leaves the result unresolved. A rate limit is an input, never learned here.
export function limits({before,debit,reserve,burn,seconds,rate}){
 const nums=[before,debit,reserve,burn,seconds,rate];
 if(!nums.every(n=>typeof n==='bigint'&&n>=0n)||seconds===0n)return 0;
 return debit+reserve>before||burn>seconds*rate?-1:1;
}
export const scenarios=['Original','Hash changed','Stale binary','Missing manifest','Parameter off by one',
 'Shared owner','Two levels of shared control','Unknown owner','Circular control','Weak reading',
 'Policy statement','Policy altered','Execution asserted','No policy evidence','Hidden owner A','Hidden owner B','Exact budget','Reserve short by one','Cycle limit exceeded','Missing telemetry'];
export function challenges(inputs,interfaces,motions){
 const out=[],roots=boards.map(g=>control(g,['a','b'],2));
 function push(id,k,truth,checks){
  out.push([id,k,Number(truth),...checks]);
 }
 for(const p of inputs.filter(p=>p.split==='test')){
  const d=interfaces.find(x=>x.id===p.id),test=h=>program(p,d,h);
  const ok=test(p.wasm),change=(p.wasm[0]==='0'?'1':'0')+p.wasm.slice(1);
  const param=2_000_000_000;
  const good=match(param,param);
  const boundary={before:2n**56n,debit:2n**56n-2n,reserve:2n,burn:6000000n,seconds:60n,rate:100000n};
  for(const [j,edit] of [{},{debit:boundary.debit+1n},{burn:boundary.burn+1n},{seconds:null}].entries())
   push(p.id,16+j,j===0,[ok,limits({...boundary,...edit}),roots[0],1]);
  push(p.id,0,1,[ok,good,roots[0],1]);
  push(p.id,1,0,[test(change),good,roots[0],1]);
  push(p.id,2,0,[test(p.oldWasm),good,roots[0],1]);
  push(p.id,3,0,[program(p,{...d,after:null},p.wasm),good,roots[0],1]);
  push(p.id,4,0,[ok,match(param+1,param),roots[0],1]);
  for(let k=1;k<5;k++)push(p.id,4+k,0,[ok,good,roots[k],1]);
  push(p.id,9,1,[ok,good,roots[0],0]);
  // Indistinguishable public inputs and different hidden ground truth.
  for(const k of [14,15])push(p.id,k,k===14,[ok,good,roots[3],1]);
 }
 for(const m of motions){
  for(const [k,value] of [[10,m.expected],[11,m.changed],[12,m.expected],[13,null]]){
   push(m.id,k,k===10&&m.expected!=null,[1,motion(m,value,k===12),roots[0],1]);
  }
 }
 return out;
}
