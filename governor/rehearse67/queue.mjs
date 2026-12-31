// Measurement and append use separate machines. The publisher runs no native candidate.
import {readFileSync as read,writeFileSync as write,appendFileSync as append,existsSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {live} from '../preflight66/api.mjs';
import {verifySources} from '../preflight66/source.mjs';
import source from '../preflight66/opening.json' with {type:'json'};
import model from './model.json' with {type:'json'};
import {canonical,decode,encode,describe,expected,sum} from './kernel.mjs';
const feed='rehearse67/feed.txt',path=v=>'rehearse67/results/'+v+'.json';
const print=(key,value)=>{
 if(process.env.GITHUB_OUTPUT)append(process.env.GITHUB_OUTPUT,key+'='+value+'\n');
 console.log(key,key==='trace'?value.length:value);
};
export async function verifyFeed(){
 const text=read(feed,'utf8');
 assert.ok(text.startsWith(model.opening.join('\n')+'\n')&&text.endsWith('\n'));
 const lines=text.slice(0,-1).split('\n'),known=await expected(),ids=new Set();
 assert.ok(lines.length<=192);
 for(const [i,line] of lines.entries()){
  const r=decode(line);
  assert.ok(!ids.has(r.next));ids.add(r.next);
  if(i<model.opening.length)continue;
  const data=read(path(r.next),'utf8'),trace=JSON.parse(data);
  assert.equal(data,canonical(trace));
  assert.equal(encode(await describe(trace,known)),line);
 }
 return ids;
}
function vendor(revision){
 assert.match(revision,/^[a-f0-9]{40}$/);
 const url='https://download.dfinity.systems/ic/'+revision+'/binaries/x86_64-linux/SHA256SUMS';
 const text=execFileSync('curl',['--proto','=https','--proto-redir','=https','-fsSL','--max-time','30','--retry','1',url],{encoding:'utf8'});
 const hash=text.match(/^([a-f0-9]{64})\s+\*?pocket-ic\.gz$/m)?.[1];
 assert.ok(sum(hash));return hash;
}
async function queue(){
 const ids=await verifyFeed(),book=await live(source);
 if(book.seen>=model.finish||ids.size>=192)return [];
 return book.rows.filter(r=>r.certified&&!ids.has(r.revision)&&r.revision!==model.base);
}
if(import.meta.main){
 const mode=process.argv[2];
 if(mode==='--check')console.log((await verifyFeed()).size,'verified public pairs');
 else{
  const rows=await queue();
  if(mode==='--pending')print('pending',rows.length);
  else if(mode==='--measure'){
   // A missing binary for one revision must not hide other pending candidates.
   const {pair}=await import('./execute.mjs');
   const unique=new Set();
   for(const r of rows.slice().sort((a,b)=>Number(b.lane===1)-Number(a.lane===1)||b.index-a.index)){
    if(unique.has(r.revision))continue;
    unique.add(r.revision);
    try{
     verifySources([r]);
     const pin=vendor(r.revision),test=await pair(model.base,r.revision,pin);
     const report=await describe(test);
     assert.ok(report.grade[0]!==0);
     print('trace',Buffer.from(canonical(test)).toString('base64'));
     break;
    }catch(e){console.log('No verified result',r.revision,String(e.message).slice(0,180))}
   }
  }else if(mode==='--append'){
   const encoded=process.env.REHEARSAL;
   assert.ok(encoded&&encoded.length<24576&&/^[a-zA-Z0-9+/]+=*$/.test(encoded));
   const text=Buffer.from(encoded,'base64').toString('utf8'),packet=JSON.parse(text);
   assert.equal(text,canonical(packet));
   const r=await describe(packet),line=encode(r);
   const origin=rows.find(x=>x.revision===r.next);
   assert.ok(origin&&r.grade[0]!==0&&!existsSync(path(r.next)));
   assert.equal(vendor(r.next),r.pin);
   verifySources([origin]);
   mkdirSync('rehearse67/results',{recursive:true});
   write(path(r.next),text,{flag:'wx'});
   append(feed,line+'\n');
   await verifyFeed();print('revision',r.next);
  }else throw Error('Unknown mode');
 }
}
