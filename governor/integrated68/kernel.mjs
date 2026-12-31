// Independent reconstruction of the Lab's decisions and balances.
export const actions=['Proceed','Hold','Defer'];
export const labels=['Raw Gen 2','Technical checks with Gen 2','Technical checks','Domain evidence',
 'Source','Runtime','Recovery','Interpretation','Rollout risk','Additional evidence'];
export const faults=['Complete checkpoint','Interrupted upgrade','Lost acknowledgment','Duplicate request',
 'Reordered journal','Missing operation','Conflicting duplicate','Damaged checkpoint','Restart during replay','Missing reference'];
export const plans=['Restore','Replay','Pause'];
export function ensure(ok,msg='Invalid Phase 68 evidence'){if(!ok)throw Error(msg)}
export function join(...calls){
 ensure(calls.every(k=>Number.isInteger(k)&&k>=0&&k<=2),'Invalid action');
 return calls.includes(1)?1:calls.includes(2)?2:0;
}
export function evaluate(v){
 ensure(v.length===10);
 return [join(v[2],v[3],v[4],v[5],v[6],v[9]),join(...v)];
}
export function expected(cut,fault){
 ensure(Number.isInteger(cut)&&cut>=0&&cut<24&&Number.isInteger(fault)&&fault>=0&&fault<10);
 if([5,6,9].includes(fault))return [2,0,0,0,0,0,0,0,0,0];
 const accounts=[10000,10000,10000,10000];
 let paid=0;
 for(let i=0;i<24;i++){const n=11+37*i;accounts[i%4]-=n;paid+=n}
 return [+(fault!==0),+([2,3].includes(fault)),fault===0?24:fault===7?0:cut,24,paid,...accounts,+(fault===8)];
}
export const START=1798761600,END=1806388800;
export const decode=line=>{
 const [id,filed,hash,input,decision,...more]=line.split(' ');
 ensure(!more.length&&/^[1-9]\d{0,14}$/.test(id)&&/^\d{10}$/.test(filed)&&+filed>=START&&+filed<END&&
  /^[a-f\d]{64}$/.test(hash)&&/^[012]{10}$/.test(input)&&/^[012]{2}$/.test(decision),'Invalid commitment');
 const v=input.split('').map(Number),[rules,call]=evaluate(v);
 ensure(decision===String(rules)+call,'Lab disagreement');
 return {id:+id,filed:+filed,hash,v,rules,call};
};
export function parse(wire){
 ensure(typeof wire==='string'&&wire.endsWith('\n')&&wire.length<70000);
 const lines=wire.slice(0,-1).split('\n'),issued=Number(lines[0].split(' ')[1]);
 ensure(lines[0]==='SSGI68 '+issued+' 24,144,72,0'&&Number.isSafeInteger(issued)&&issued>1798755000&&issued<END);
 ensure(lines.length<=385);
 let prior=issued;
 const ids=new Set();
 const rows=lines.slice(1).map(s=>{
  const [when,...fields]=s.split(' '),time=Number(when);
  const row=decode(fields.join(' '));
  ensure(/^\d{10}$/.test(when)&&time>=prior&&time>=row.filed&&time<END+3700&&!ids.has(row.id));
  ids.add(row.id);prior=time;return {...row,time};
 });
 return {lines,issued,rows};
}
