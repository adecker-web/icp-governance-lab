// Secondary stress test. Count every path with exactly two false reports
// before the verifier stops on a wrongful grant proposed by the primary reader.
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {reports,guide,pack} from './study.mjs';
import {verifier,allow} from './evidence.mjs';
const json=k=>JSON.parse(read('critic59/'+k+'.json'));
const open=verifier(json('plan'));
const rows=reports(json('stress'),json('stress-predictions').arms);
let errors=0,traces=0,wrong=0,exposed=0,first=null;
for(const [i,r] of rows.entries())for(let w=0;w<4;w++){
 const hints=guide(r,w),t=pack(r.ref,w);
 if(!allow(hints[0])||allow(t))continue;
 errors++;
 const start=wrong;
 function visit(bits,faults){
  const q=open(r.ref.bits.length,hints);
  for(const b of bits)q.reply(q.status().j,b);
  const z=q.status();
  assert.notEqual(z.result,'invalid');
  if(z.result!=='hold'){
   if(faults<2)assert.equal(z.result,'block');
   else{
    traces++;
    if(z.result==='grant'){
     wrong++;
     if(!first||bits.length<first.bits.length)first={i,w,bits};
    }
   }
   return;
  }
  const b=(t>>z.j)&1;
  visit([...bits,b],faults);
  if(faults<2)visit([...bits,b^1],faults+1);
 }
 visit([],0);
 exposed+=+(start<wrong);
}
assert.equal(json('stress-summary').methods.reader.bad,errors);
const result=JSON.stringify({errors,traces,wrong,exposed,first})+'\n';
console.log(result);
if(existsSync('critic59/beyond.json'))assert.equal(read('critic59/beyond.json','utf8'),result);
write('build/59/beyond.json',result);
