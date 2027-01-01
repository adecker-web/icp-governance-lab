import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as save} from 'node:fs';
import {createHash} from 'node:crypto';
const dir='build/101/decoder/';
const hash=b=>createHash('sha256').update(b).digest('hex');
const b=read(dir+'decoder.wasm'),{instance:{exports:mod}}=await WebAssembly.instantiate(b);
const start=mod.init(),docs=JSON.parse(read('forecast87/notes.json')).list,rows=[];
const ids=JSON.parse(read(dir+'native.json')).map(r=>r.id);
assert.equal(ids.length,25);
for(const id of ids.toReversed()){
 const d=docs.find(r=>r.id===id);
 const x=Buffer.from(d.text,'ascii');assert.ok(x.length<=138);
 new Uint8Array(mod.memory.buffer,start,x.length).set(x);
 const p=mod.encode(x.length);
 const out=Buffer.from(new Uint8Array(mod.memory.buffer,p,578*4));
 const expected=read(dir+id+'.bin');
 const entry={id,bytes:hash(out),identical:out.equals(expected),logits:[out.readFloatLE(0),out.readFloatLE(4)]};
 console.log(entry);rows.push(entry);
}
save(dir+'wasm.json',JSON.stringify({moduleBytes:b.length,heapBytes:mod.memory.buffer.byteLength,moduleHash:hash(b),rows},null,2));
assert.ok(rows.every(v=>v.identical));
