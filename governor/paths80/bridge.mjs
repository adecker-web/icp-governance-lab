// Read-only projection for an individual Phase 79 filing. No later edits are assumed.
// Historical comparison, training and scoring do not depend on this reader.
import {Principal} from '@icp-sdk/core/principal';
import {agent} from '../challenge69/control.mjs';
import {live as ledger} from '../forward79/api.mjs';
import opening from '../forward79/opening.json' with {type:'json'};
import {run} from './model.mjs';
const check=x=>{if(!x)throw Error('Unsupported or incomplete input')};
const rev=s=>/^[a-f0-9]{40}$/.test(s);
function fields(bytes){
 check(bytes instanceof Uint8Array&&bytes.length<=131072);
 let i=0;
 function slice(n){check(Number.isSafeInteger(n)&&n>=0&&i+n<=bytes.length);i+=n;return bytes.subarray(i-n,i)}
 function read(){
  let n=0n;
  for(let j=0;j<10;j++){const v=slice(1)[0];check(j<9||v<=1);n|=BigInt(v&127)<<BigInt(7*j);if(v<128)return n}
  throw Error('Long integer');
 }
 const map=new Map();
 while(i<bytes.length){
  const tag=Number(read()),field=Math.floor(tag/8);
  check(field>0&&field<536870912);
  const type=tag%8;
  const value=type===0?read():type===1?slice(8):type===2?slice(Number(read())):type===5?slice(4):null;check(value!==null);
  if(!map.has(field))map.set(field,[]);map.get(field).push(value);
 }
 const one=k=>{const a=map.get(k)??[];check(a.length<=1);return a[0]};
 return {one,text:k=>new TextDecoder('utf-8',{fatal:true}).decode(one(k))};
}
function varint(n){
 check(Number.isSafeInteger(n)&&n>0);const out=[];
 while(n>=128){out.push(128+n%128);n=Math.floor(n/128)}
 return [...out,n];
}
const asBp=v=>{const n=Math.round(v*10000);check(n>=0&&n<=10000&&n/10000===v);return n};
async function query(api,key,version,k){
 const name=new TextEncoder().encode(key);check(name.length<128);
 const v=version?[8,...varint(version)]:[],arg=Uint8Array.from([...(v.length?[10,v.length,...v]:[]),18,name.length,...name]);
 const r=await api.query('rwlgt-iiaaa-aaaaa-aaaaa-cai',{methodName:'get_value',arg});
 check(r.status==='replied');
 const w=fields(r.reply.arg),n=Number(w.one(2)),ns=w.one(5);
 check(!w.one(1)&&!w.one(4)&&typeof ns==='bigint'&&ns>0n&&Number.isSafeInteger(n)&&n>0&&(!version||n<=version));
 const x=fields(w.one(3));
 if(k===0){const value=x.text(9);check(rev(value));return {n,ns,value}}
 const old=x.text(2),next=x.text(1),p=x.one(3);
 check(rev(old)&&rev(next)&&old!==next&&(!p||p.byteLength===8));
 return {n,ns,value:[old,next,asBp(p?new DataView(p.buffer,p.byteOffset,8).getFloat64(0,true):0)]};
}
export async function project(r,api){
 const {id,k,key}=r;
 check([0,1,2,3].includes(k)&&Number.isSafeInteger(id)&&Number.isSafeInteger(r.filed));
 const limit=BigInt(r.filed)*1000000000n;
 let prior,request,sub=[],version,dict;
 if(k===3){
  check(r.version>0&&BigInt(r.ns)<limit&&r.members.length&&r.add.length+r.remove.length);
  dict=[...new Set([...r.members,...r.add,...r.remove])].sort();
  const ids=a=>a.map(v=>{check(Principal.fromText(v).toText()===v);return dict.indexOf(v)+1});
  prior=ids(r.members);version=r.version;
  const a=ids(r.add),b=ids(r.remove);
  request=[2,a.length,b.length,...a,...b];
  if(a.length&&b.length)sub=[2,a.length,0,...a];
  else if(a.length+b.length>1){const h=Math.ceil((a.length+b.length)/2);sub=[2,a.length?h:0,b.length?h:0,...a.concat(b).slice(0,h)]}
 }else{
  api??=await agent();
  const name=k===0?'subnet_record_'+Principal.fromText(key).toText():'standard_engine_replica_version';
  let state=null,alt=null,v=0;
  for(let j=0;j<24;j++){
   const x=await query(api,name,v,k);
   if(x.ns<limit){
    if(!state)state=x;
    else if(x.value!==state.value&&x.value!==r.arg){alt=x.value;break}
    if(k!==0)break;
   }
   if(x.n<=1)break;v=x.n-1;
  }
  check(state);version=state.n;
  if(k===0){
   check(rev(r.arg));dict=[state.value,r.arg];prior=[1];request=[1,2];
   check(dict[0]!==dict[1]);if(alt){dict.push(alt);sub=[1,3]}
  }else{
   const [a,b,z,...extra]=r.arg.split(':');check(!extra.length&&rev(a)&&rev(b)&&a!==b&&/^[0-9]{1,19}$/.test(z));
   const bits=new DataView(new ArrayBuffer(8));bits.setBigUint64(0,BigInt(z));
   const target=asBp(bits.getFloat64(0));check(k===(target===0||target===10000?2:1));
   const [u,w,level]=state.value;
   dict=[...new Set([u,w,a,b])];prior=[1,2,level];request=[0,dict.indexOf(a)+1,dict.indexOf(b)+1,target];
   const start=u===a&&w===b?level:0;
   if(Math.abs(target-start)>1)sub=[...request.slice(0,3),Math.floor((target+start)/2)];
  }
 }
 const packet=[[24,0],prior,request,sub];check(run(packet).length===4);
 return {id,k,packet,dict,priorVersion:version,live:true,at:r.at,overlap:r.overlap,decided:r.decided};
}
export async function latest(){
 const x=await ledger(opening.id,opening);
 check(!x.meta.note&&x.meta.clock-x.meta.last<=180&&!x.invalid&&!x.full);
 const r=x.rows.at(-1);
 return {seen:x.seen,record:r?await project(r):null};
}
