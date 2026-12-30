import {readFileSync as read,mkdirSync,writeFileSync as write,copyFileSync as copy} from 'node:fs';
import {execFileSync as run} from 'node:child_process';
import {fit,deliberation,resolve} from './plan.mjs';
import {pairs} from './replay.mjs';
import {cases} from './controls.mjs';
import assert from 'node:assert/strict';
const txt=JSON.stringify;
for(const role of ['lexical','trigram']){
 const dir='build/16/'+role;
 mkdirSync(dir,{recursive:true});
 const lexical=role==='lexical',training=fit(role).map(g=>lexical?[g]:g);
 write(dir+'/Model.mo','import C "Classifier";module {public let data:C.Model={lexical='+lexical+';training='+txt(training)+'}}\n');
 for(const f of ['Governor','Classifier','Pact'])copy('council/'+f+'.mo',dir+'/'+f+'.mo');
 const wasm='build/'+role+'.wasm',flags=['--package','core',process.env.CORE];
 run('moc',[...flags,'--idl','--public-metadata','candid:service','--release','-o',wasm,dir+'/Governor.mo'],{stdio:'inherit'});
 copy(wasm,'deploy/'+role+'/'+role+'.wasm');
 if(process.argv.includes('--test')){
   const tests=['import M "Model";import C "Classifier";import P "Pact";import Nat8 "mo:core/Nat8";'];
   for(const x of [...pairs,...cases]){
     const v=deliberation(x),own=lexical?v.word:v.gram,peer=lexical?v.gram:v.word;
     const review=lexical?v.byWord:v.byGram;
     tests.push('do {let w=C.propose(M.data,'+txt(x.prompt)+','+txt(x.second)+');assert w=='+txt(own)+';assert P.review(w,'+txt(peer)+')=='+txt(review)+';let p={P.empty with word='+txt(v.word)+' : [Nat8];gram='+txt(v.gram)+' : [Nat8];byWord='+txt(v.byWord)+' : [Nat8];byGram='+txt(v.byGram)+' : [Nat8]};assert P.code(p,'+txt(x.context)+')=='+txt(resolve(x).code)+'};');
   }
   write(dir+'/Check.mo',tests.join('\n')+'\n');
   run('moc',[...flags,'-r',dir+'/Check.mo'],{stdio:'inherit'});
 }
}
assert.equal(read('build/lexical.did','utf8'),read('build/trigram.did','utf8'));
