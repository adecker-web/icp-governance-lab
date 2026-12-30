import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {strict as assert} from 'node:assert';
import {collect,evaluate,stop} from './score.mjs';
const stringify=data=>JSON.stringify(data,(_,v)=>typeof v==='bigint'?{$nat:String(v)}:v instanceof Uint8Array?{$bytes:Buffer.from(v).toString('base64')}:v,1)+'\n';
export const load=path=>JSON.parse(readFileSync(path,'utf8'),(_,v)=>v?.$nat!==undefined?BigInt(v.$nat):v?.$bytes!==undefined?Uint8Array.from(Buffer.from(v.$bytes,'base64')):v);
export const opening='sgm2/reports/opening.json';
export async function report(args){
 const original=existsSync(opening)?load(opening):null;
 const data=args.includes('--offline')?original:await collect();
 const out=await evaluate(data);
 assert.equal(out.startup.length,3);
 assert.ok(out.scans>0);
 if(original){
   const saved=await evaluate(original);
   assert.deepEqual(out.journal.slice(0,saved.journal.length),saved.journal);
   assert.equal(saved.opened,out.opened);
   assert.ok(out.scans>=saved.scans);
 }
 if(args.includes('--publish')){
   mkdirSync('sgm2/reports',{recursive:true});
   const day=86400;
   const slot=Math.min(3,Math.floor((out.clock-out.opened)/(7*day)));
   const path=!original?opening:out.clock>stop+3600?'sgm2/reports/close.json':slot?'sgm2/reports/week-'+slot+'.json':null;
   if(path&&!existsSync(path))writeFileSync(path,stringify(data),{flag:'wx'});
 }
 console.log(new Date(out.clock*1000).toISOString(),out.scans,'source scans,',out.rows.length,'certified pairs,',out.waiting,'pending,',out.startup.length,'startup cases',out.issues);
 return out;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await report(process.argv.slice(2));
