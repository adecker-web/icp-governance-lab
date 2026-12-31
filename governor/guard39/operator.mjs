// Standalone signer. Ephemeral non-exportable private key, one round, no network.
import {createInterface} from 'node:readline';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {digest,hex} from '../economics/format.mjs';
import {vote} from './models.mjs';
import {hashPlan,checkPlan,message} from './ballots.mjs';
import questions from './cases.json' with {type:'json'};
import manifest from './manifest.json' with {type:'json'};
const index=Number(process.argv[2])-1;
if(!Number.isInteger(index)||index<0||index>6)throw Error('Choose a reviewer number from 1 to 7');
for(const [file,sha] of Object.entries(manifest.files))if(await digest(readFileSync(file))!==sha)throw Error('Changed file '+file);
const {privateKey,publicKey}=await crypto.subtle.generateKey({name:'Ed25519'},false,['sign','verify']);
const key=hex(new Uint8Array(await crypto.subtle.exportKey('raw',publicKey)));
const input=createInterface({input:process.stdin,terminal:false});
console.log(JSON.stringify({index,key}));
for await(const line of input){
 const plan=JSON.parse(line);
 checkPlan(plan);
 if(plan.keys[index]!==key)throw Error('This seat was not included');
 const round=await hashPlan(plan);
 let predictions;
 if(!index){
  const code="import json,fit;print(json.dumps(fit.predict([r['text'] for r in fit.read('cases')])))";
  predictions=JSON.parse(execFileSync('python3',['-c',code],{env:{...process.env,PYTHONPATH:'guard39'}}));
 }
 const ballots=[];
 for(const [i,r] of questions.entries()){
   const v=index?vote(index,r.text):predictions[i][0];
   const sig=await crypto.subtle.sign('Ed25519',privateKey,message(round,index,r,v));
   ballots.push([r.id,v,hex(new Uint8Array(sig))]);
 }
 console.log(JSON.stringify({index,round,ballots}));
 break;
}
