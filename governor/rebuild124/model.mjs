import {transfer} from './transfer.mjs';
import {train} from './reader.mjs';
import {pattern} from '../trace123/reader.mjs';
import {artifacts,valid} from '../trace123/model.mjs';
import {decide} from './gate.mjs';

function check(ok){if(!ok)throw Error('Invalid reconstruction data')}
const equal=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const state=(x,y)=>x==null||y==null?0:x===y?1:-1;
const count=(rows,f)=>rows.filter(f).length;
export const rootRevision='2407385056dbcd1d5eb15b84a9c0cd5f511ff997';

// No vote, outcome, release digest, model output or installation state enters this check.
export function evidence(f,n,p,r,build){
 if(!n||!p||n.withheld)return [0,0,0,0];
 const {id,role,title,hash,skip}=f;
 const nns=n.id===id&&p.id===id&&n.role===role&&pattern(title)===role&&role>=1&&role<=6&&
   n.title===title&&n.action==='AddSnsWasm'&&n.skip===skip&&(n.source===null||n.source===id)&&
   valid(hash)&&p.digest===hash&&n.digest===hash&&n.declared===hash&&p.bytes===n.bytes&&
   Number.isSafeInteger(p.bytes)&&p.bytes>0&&valid(p.module)?1:-1;
 if(!r)return [nns,0,0,0];
 const titleRev=title.match(/\bcommit ([a-f0-9]{7,40})$/i)?.[1];
 if(r.id!==id||!titleRev||!(/^[0-9a-f]{40}$/.test(r.revision))||!r.revision.startsWith(titleRev)||
    r.file!==artifacts[role])return [nns,-1,0,0];
 const rev=state(p.revision,r.revision);
 const service=p.service==null||p.source==null?0:valid(p.source)&&p.service===p.source?1:-1;
 let rebuilt=0;
 if(build)rebuilt=role===1&&r.revision===rootRevision&&build.revision===r.revision&&build.target===r.file&&
   build.sha256===p.digest&&build.bytes===p.bytes&&build.moduleSha256===p.module?1:-1;
 return [nns,rev,service,rebuilt];
}

// Replace one slot, then require an exact six-hash key before following each edge.
export function branch(f,steps,index){
 check(f.role===1&&valid(f.hash)&&index>0&&index<steps.length&&
   steps.every(s=>s.length===6&&s.every(valid))&&new Set(steps.map(s=>s.join())).size===steps.length);
 const key=[f.hash,...steps[index-1].slice(1)];
 const at=steps.findIndex(s=>equal(s,key));
 return [f.id,index,Number(key.slice(1).includes(key[0])),at,at<0?0:steps.length-1-at];
}
export function inputs({filings,observations,programs,releases,builds,scan,sample,distributions}){
 check(filings.length===73&&observations.programs.length===73&&releases.length===73&&
   programs.length===50&&new Set(programs.map(p=>p.id)).size===50&&builds.length<=1);
 const byId=new Map(programs.map(p=>[p.id,p]));
 const training=[],clean=[],later=[];
 const evidenceRows=filings.map((f,i)=>{
  const {id,role}=f,p=byId.get(id),r=releases[i],record=observations.programs[i];
  check((i===0||id>filings[i-1].id)&&r.id===id&&record.id===id);
  const d=evidence(f,record.nns,p,r,builds.find(b=>b.revision===r.revision&&b.target===r.file));
  if(p){
   check(d[0]===1&&p.exports.length>0&&equal(p.exports,[...new Set(p.exports)].sort()));
   if(id<=139000){
    const sample={role,exports:p.exports};
    training.push(sample);
    // Exploratory correction after seeing the nine deferrals. No holdout row joins the fit.
    if(d.slice(0,3).every(x=>x===1))clean.push(sample);
   }else later.push(f);
  }
  return [id,role,...d];
 });
 check(training.length===28&&later.length===22);
 const base=train(training),filtered=train(clean);
 const tests=later.map(({id,role,title})=>{
  const names=byId.get(id).exports;
  return [id,role,...base(names),filtered(names)[1],pattern(title)];
 });
 const pair=[137919,137920].map(id=>filings.find(f=>f.id===id));
 const steps=observations.steps;
 const at=steps.findIndex(s=>s[0]===pair[1].hash);
 check(at>0&&equal(steps[at].slice(1),steps[at-1].slice(1)));
 const paths=pair.map(f=>branch(f,steps,at));
 check(scan.open===scan.reviews.length&&scan.end>=scan.start);
 for(const p of distributions){
  if(p.exports===null){check(p.digest===null);continue}
  check(valid(p.manifest)&&valid(p.digest)&&p.digest===p.expected&&p.exports.length>0&&equal(p.exports,[...new Set(p.exports)].sort()));
 }
 const extra=transfer(sample,distributions,programs,filings,releases);
 return {evidenceRows,tests,paths,extra,context:[training.length,clean.length,scan.head,scan.open,steps.length]};
}
export function evaluate({evidenceRows,tests,paths,extra,context}){
 const files=evidenceRows.map(r=>[...r,...decide(...r.slice(2))]);
 const roll=[files.length,...[2,3,4,6].map(k=>count(files,r=>r[k]===1)),
  count(files,r=>r[6]===-1),count(files,r=>r[6]===0),count(files,r=>r[5]!==0),
  count(files,r=>r[7]===1),count(files,r=>r[5]===-1)];
 const scores=[tests.length,...[2,3,5,6].flatMap(k=>[count(tests,r=>r[1]===r[k]),count(tests,r=>r[k]===0)]),
  count(tests,r=>r[4]<10000),count(tests,r=>r[4]<10000&&r[3]===r[1])];
 const external=[extra.length,count(extra,t=>t[6]===1),
  ...[2,3,5].flatMap(k=>[count(extra,r=>r[k]===r[1]),count(extra,r=>r[6]===1&&r[k]===0)])];
 return {summary:[roll,scores,context,external],files,tests,paths,extra};
}
export function serial(seal,r){
 return 'SSGI124 '+seal+'\n'+[...r.summary,...r.files,...r.tests,...r.paths,...r.extra].map(v=>v.join(',')).join('\n')+'\n';
}
