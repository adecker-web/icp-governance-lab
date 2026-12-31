// Narrow reader for ICP ledger Block and Transaction fields, in integer e8s.
// No account, memo, authorization or allowance is retained in the public sample.
import {hex,digest} from '../economics/format.mjs';
const ok=(condition,reason)=>{if(!condition)throw Error(reason)};
function message(data){
 ok(data instanceof Uint8Array,'Missing encoded field');
 let cursor=0;
 const fields=new Map();
 function integer(){
  let n=0n;
  for(let j=0;j<10&&cursor<data.length;j++){
   const byte=data[cursor++];
   n+=BigInt(byte&127)<<BigInt(j*7);
   if(byte<128){ok(n<=0xffffffffffffffffn,'Wide integer');return n}
  }
  throw Error('Unterminated integer');
 }
 while(cursor<data.length){
  const key=Number(integer()),id=Math.floor(key/8);
  ok(Number.isSafeInteger(key)&&id>0&&!fields.has(id),'Invalid or repeated field');
  if(key%8===0)fields.set(id,integer());
  else{
   ok(key%8===2,'Unexpected wire type');
   const n=Number(integer());
   ok(Number.isSafeInteger(n)&&n<=data.length-cursor,'Truncated field');
   fields.set(id,data.subarray(cursor,cursor+n));cursor+=n;
  }
 }
 return fields;
}
function value(data){
 const v=message(data).get(1)??0n;
 ok(typeof v==='bigint','Invalid amount');
 return v;
}
export function readBlock(data){
 const block=message(data),parent=message(block.get(1)).get(1);
 ok(parent?.length===32,'Missing parent');
 const time=value(block.get(2)),tx=message(block.get(3));
 const ops=[1,2,3].filter(k=>tx.has(k));
 ok(ops.length===1,'Ambiguous operation');
 const op=ops[0],d=message(tx.get(op));
 const amount=value(d.get(3));
 const kind=op===1?'burn':op===2?'mint':d.has(5)?'approve':'send';
 ok(kind!=='approve'||(!d.has(6)&&amount===0n),'Unexpected approval');
 const fee=op===3?value(d.get(4)):0n;
 return {parent:hex(parent),time:Number(time/1000000000n),kind,amount:amount.toString(),fee:fee.toString()};
}
export async function trace(blocks,start,tip){
 ok(Number.isSafeInteger(start)&&start>0&&blocks.length>0,'Invalid ledger range');
 const hashes=await Promise.all(blocks.map(b=>digest(b)));
 ok(hashes.at(-1)===tip,'Unrecognized chain tip');
 let time=0;
 return blocks.map((b,i)=>{
  const row=readBlock(b);
  ok(i===0||row.parent===hashes[i-1],'Broken parent link');
  ok(row.time>=time,'Nonmonotonic block time');time=row.time;
  return [start+i,row.time,row.kind,row.amount,row.fee];
 });
}
