// Fetch only the six named DFINITY directories and verify each digest before parsing.
import sample from '../../benchmarks/v5/sample.json' with {type:'json'};
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {hash} from '../proof112/io.mjs';
import {inspect} from './inspect.mjs';
import {artifacts} from '../trace123/model.mjs';
import assert from 'node:assert/strict';

async function fetchFile(url){
 try{
  const {stdout}=await promisify(execFile)('curl',['--proto','=https','-fsSL','--retry','2','--max-time','60',url],
    {encoding:'buffer',maxBuffer:4*1024*1024});
  return stdout;
 }catch{return null}
}
async function readRelease({id,revision}){
 assert(Number.isSafeInteger(id)&&/^[a-f0-9]{40}$/.test(revision));
 const archive=await fetchFile('https://ic-api.internetcomputer.org/api/v3/proposals/'+id);
 assert(archive,'Cannot verify revision locator');
 const filing=JSON.parse(archive);
 assert.equal(filing.proposal_id,id);
 assert.equal(filing.action_nns_function,'ReviseElectedGuestosVersions');
 assert.equal(filing.payload.replica_version_to_elect,revision);
 const base='https://download.dfinity.systems/ic/'+revision+'/canisters/';
 const manifest=await fetchFile(base+'SHA256SUMS');
 const lines=Array.from((manifest??'').toString().matchAll(/^([a-f0-9]{64})[ \t]+\*?(\S+)$/gm));
 const rows=[];
 for(let role=1;role<=6;role++){
  const name=artifacts[role],items=lines.filter(m=>m[2]===name);
  assert(items.length<2,'Duplicate filename in manifest');
  const expected=items[0]?.[1]??null;
  const raw=expected?await fetchFile(base+name):null;
  if(raw)assert.equal(hash(raw),expected,'Release bytes differ from manifest');
  const info=raw?inspect(raw):null;
  rows.push({revision,role,manifest:manifest?hash(manifest):null,expected,digest:info?.digest??null,exports:info?.exports??null});
 }
 console.log(id,rows.filter(r=>r.exports).length,'of 6 files');
 return rows;
}
const files=[];
for(let i=0;i<sample.length;i+=3)files.push(...(await Promise.all(sample.slice(i,i+3).map(readRelease))).flat());
mkdirSync('build/124',{recursive:true});
writeFileSync('build/124/distributions.json',JSON.stringify(files)+'\n');
if(process.argv.includes('--verify'))assert.deepEqual(files,JSON.parse(readFileSync('rebuild124/distributions.json')));
