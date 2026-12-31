// Independently check the original bytes for each public revision. Node only.
import {createHash} from 'node:crypto';
import {readFileSync as read,writeFileSync as write,existsSync,mkdirSync} from 'node:fs';
import {execFileSync as exec} from 'node:child_process';
import {hash,ensure,valid} from './kernel.mjs';
import spec from './model.json' with {type:'json'};
const keys=['MAX_GLOBALS','MAX_FUNCTIONS','MAX_CUSTOM_SECTIONS','MAX_NUMBER_EXPORTED_FUNCTIONS',
 'MAX_NUMBER_EXPORTS','MAX_SUM_EXPORTED_FUNCTION_NAME_LENGTHS'];
export function caps(raw){
 const lines=raw.split('\n').map(s=>s.trim());
 const result=keys.map(key=>{
  const name=key.toLowerCase(),decl=lines.filter(line=>/^(pub|const )/.test(line)&&line.includes('const '+key+':'));
  const bound=lines.filter(line=>line.startsWith(name+':'));
  if(!decl.length&&!bound.length)return 0;
  ensure(decl.length===1&&bound.length===1&&bound[0]===name+': '+key+',','Ambiguous source');
  const v=decl[0].match(new RegExp('^(?:pub(?:[(]crate[)])? )?const '+key+': usize = ([0-9_]{1,14});$'));
  ensure(v&&Number(v[1].replaceAll('_',''))>0,'Unknown declaration');
  return Number(v[1].replaceAll('_',''));
 });
 ensure(valid(result),'Required settings missing');
 return result;
}
export function fetchPinned(revision){
 ensure(hash(revision));
 const cache='build/66/cache/';
 mkdirSync(cache,{recursive:true});
 const file=cache+revision;
 const data=existsSync(file)?read(file):exec('curl',['-fsSL','--max-time','35','--retry','2',
  'https://raw.githubusercontent.com/dfinity/ic/'+revision+'/rs/config/src/embedders.rs'],{maxBuffer:65536});
 ensure(data.length>0&&data.length<=65536);
 const result={revision,digest:createHash('sha256').update(data).digest('hex'),caps:caps(new TextDecoder('utf-8',{fatal:true}).decode(data))};
 if(!existsSync(file))write(file,data);
 return result;
}
export function verifySources(rows){
 const found=new Set();
 for(const r of [{revision:spec.base,digest:spec.baseDigest,caps:spec.caps},...rows]){
  const v=fetchPinned(r.revision);
  ensure(r.digest===v.digest&&r.caps.join()===v.caps.join(),'Source mismatch '+r.revision);
  found.add(r.revision);
 }
 return found.size;
}
