// The replay runs the installed model bits and the exact Motoko decision module.
// The earlier execution is a reconstruction of state, never an IC timestamp for a forecast.
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {infer,measured} from './wasm.mjs';
import {packet,transition} from '../rapid/core.mjs';
import assert from 'node:assert/strict';
const sha=s=>createHash('sha256').update(s).digest('hex');
assert.equal(sha(read('build/reviewer.wasm')),'ba4bac762e9671b66cf92ef0b6389c4e175cd470edc125e80bae0ccede40aeb0');
function records(path){
 const [fields,...rows]=read(path,'utf8').trim().split('\n').map(line=>line.split(','));
 return Object.fromEntries(rows.map(c=>[c[0],Object.fromEntries(c.map((v,i)=>[fields[i],v]))]));
}
const history=records('impact/replay.csv'),baseline=records('rapid/replay.csv');
const titles=JSON.parse(read('hybrid/titles.json','utf8'));
const pair=x=>x&&({old:x.old,next:x.next,bp:Math.round(Number(x.progress)*10000)});
const samples=[];
const header='Review a Standard Engine transition.';
let runner='import A "All";import H "Decision";import J "Journal";import D "mo:core/Debug";\n';
for(const [id,x] of Object.entries(history)){
 assert.match(id,/^\d+$/);
 const a=history[x.prior];
 if(a)assert.ok(Number(a.executed)&&Number(a.executed)<Number(x.filed));
 const evidence=packet(pair(a),pair(x));
 const signature=sha(JSON.stringify([titles[id],evidence]));
 assert.equal(signature,baseline[id].input_sha256);
 const {risk,check,stance,margin}=infer(header,evidence);
 runner+='do {let x=A.get('+id+',1800000000);assert x.evidence=='+JSON.stringify(evidence)+';assert x.prompt=='+JSON.stringify(header)+';'+
   'let s:J.Score={J.pending with at=1800000001;risk='+risk+';check='+check+';stance='+stance+';margin='+margin+'};'+
   'let result=H.finish(x,s);D.print("'+id+',"#x.signal#","#x.control#","#result.call)};\n';
 samples.push({id,prior:x.prior,phase7:baseline[id].model,signal:transition(pair(a),pair(x)),raw:['Compatible','Conflict','Abstain'][stance],
   risk,check,stance,margin,outcome:baseline[id].outcome,input_sha256:sha(JSON.stringify([header,evidence]))});
}
assert.equal(samples.length,62);
write('build/8/Replay.mo',runner);
const result=execFileSync('moc',['--package','core',process.env.CORE,'-r','build/8/Replay.mo'],{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim().split('\n');
assert.equal(result.length,62);
const output=['id,prior,phase7,signal,raw,risk,check,stance,margin,outcome,input_sha256,control,hybrid'];
const counts={};
for(const [i,row] of samples.entries()){
 const [id,signal,control,hybrid]=result[i].split(',');
 assert.equal(row.id,id);assert.equal(signal,row.signal);
 const k=[row.outcome,row.raw,control,hybrid].join('/');
 counts[k]=(counts[k]||0)+1;
 output.push([...Object.values(row),control,hybrid].join(','));
}
const csv=output.join('\n')+'\n';
if(process.argv.includes('--write'))write('hybrid/replay.csv',csv);
else assert.equal(csv,read('hybrid/replay.csv','utf8'));
console.log('Historical results',counts,'Distinct model packets',measured().unique);
