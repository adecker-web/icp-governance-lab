import {valid,artifacts} from '../trace123/model.mjs';
import {pattern} from '../trace123/reader.mjs';
import {inWindow} from '../rebuild124/gate.mjs';

export const revision=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
const pos=n=>Number.isSafeInteger(n)&&n>0;
const unique=items=>[...new Set(items)];
export function request(title,summary,role){
 if(!Number.isInteger(role)||role<1||role>6||pattern(title)!==role)return null;
 const short=title.match(/\bcommit ([a-f0-9]{7,40})$/i)?.[1];
 const links=unique(Array.from(summary.matchAll(/https:\/\/github\.com\/dfinity\/ic\/tree\/([a-f0-9]{40})\b/g),m=>m[1]));
 const checkout=Array.from(summary.matchAll(/^\s*git checkout ([a-f0-9]{40})[ \t]*$/gm),m=>m[1]);
 const files=Array.from(summary.matchAll(/^[ \t]*sha256sum [^ \t\n]*\/([A-Za-z0-9_-]+\.wasm\.gz)[ \t]*$/gm),m=>m[1]);
 if(!short||links.length!==1||!links[0].startsWith(short)||checkout.length!==1||checkout[0]!==links[0]||
    files.length!==1||files[0]!==artifacts[role])return null;
 return {revision:links[0],file:files[0]};
}
export function trusted(ref){
 return typeof ref==='string'&&/^refs\/(?:heads\/(?:master|rc--[0-9]{4}-[0-9]{2}-[0-9]{2}_[0-9]{2}-[0-9]{2})|tags\/(?:ledger-suite-icrc-|release-)[0-9]{4}-[0-9]{2}-[0-9]{2}[A-Za-z0-9._-]*)$/.test(ref);
}
export function supported(p){
 return !!p&&p.kind==='sns'&&pos(p.id)&&pos(p.role)&&p.role<=6&&revision(p.revision)&&
  p.file===artifacts[p.role]&&valid(p.payload)&&valid(p.description)&&valid(p.digest)&&valid(p.declared)&&
  valid(p.module)&&pos(p.bytes)&&typeof p.skip==='boolean'&&(p.origin===null||p.id===p.origin);
}
export function compare(p,build){
 if(!supported(p))return 'unavailable';
 if(p.declared!==p.digest||p.embedded!=null&&p.embedded!==p.revision)return 'filing-conflict';
 if(!build||!Array.isArray(build.files)||p.revision!==build.revision||!pos(build.start)||
    !pos(build.finish)||build.finish<build.start)return 'unavailable';
 const candidates=build.files.filter(f=>f.role===p.role);
 if(candidates.length!==1)return 'unavailable';
 const t=candidates[0];
 if(t.file!==p.file||!valid(t.service)||!valid(t.module)||!valid(t.digest)||!pos(t.bytes))return 'unavailable';
 if(p.digest!==t.digest||p.module!==t.module||p.bytes!==t.bytes||p.service!=null&&p.service!==t.service)return 'build-conflict';
 return p.service===t.service&&p.embedded===p.revision?'match':'unavailable';
}
// Re-read the signed proposal after public readback. Stricter than checking a scheduled deadline.
export function timely(a,start,finish,published,b,end){
 if(!supported(a)||!supported(b)||!inWindow(a,start)||!inWindow(b,end)||
   ![start,finish,published,end].every(pos)||start>finish||finish>published||published>end||
   end>=a.deadline||end>=b.deadline)return false;
 return ['id','opened','payload','description','revision','role','file','digest','module','bytes','service',
  'embedded','declared','skip','origin'].every(k=>a[k]===b[k]);
}
export function replace(p,prior){
 if(!supported(p)||!Array.isArray(prior)||prior.length!==6||!prior.every(valid))return null;
 const after=prior.slice(),index=p.role-1;
 if(!p.skip)after[index]=p.digest;
 return {prior,after,change:p.skip?'skip':after[index]===prior[index]?'unchanged':'replace',
  collision:after.some((h,j)=>index!==j&&h===after[index])};
}
// Integer offsets from 0 through 3599, success strictly before the cut-off.
export function opportunities(window,seconds,overhead=0){
 if(![window,seconds,overhead].every(v=>Number.isSafeInteger(v)&&v>=0))throw Error('Invalid duration');
 return Math.max(0,Math.min(3600,window-seconds-overhead));
}
