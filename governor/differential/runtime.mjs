import {createHash} from 'node:crypto';
import {mkdirSync,writeFileSync,existsSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import known from './digests.json' with {type:'json'};
export const sha=data=>createHash('sha256').update(data).digest('hex');
export function binary(v,pin=known[v]){
 assert.match(v,/^[a-f0-9]{40}$/);
 const dir='build/13/runtime/'+v;
 const url='https://download.dfinity.systems/ic/'+v+'/binaries/x86_64-linux/';
 const get=f=>execFileSync('curl',['--proto','=https','--proto-redir','=https','-fsSL','--max-time','135','--retry','2',url+f],{maxBuffer:96000000});
 const sum=pin??get('SHA256SUMS').toString().match(/^([a-f0-9]{64})\s+\*?pocket-ic\.gz$/m)?.[1];
 assert.match(sum,/^[a-f0-9]{64}$/);
 const cache='build/13/bin/'+v+'.gz';
 const data=existsSync(cache)?readFileSync(cache):get('pocket-ic.gz');
 assert.equal(sha(data),sum);
 mkdirSync(dir,{recursive:true});
 writeFileSync(dir+'/pocket-ic',gunzipSync(data,{maxOutputLength:210000000}),{mode:0o700});
 return sum;
}
