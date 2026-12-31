import {strict as assert} from 'node:assert';
import {existsSync,readFileSync as read,writeFileSync as write} from 'node:fs';
import {decode,lookup,matrix} from '../active55/learn.mjs';
import {compile,decide,ticket,verified,witness,audit,payment,target,single} from './logic.mjs';

const get=path=>JSON.parse(read(path));
const src='intent56/',out='build/56/';
const lex=get(src+'lexicon.json'),manifest=get(src+'manifest.json');
const input=get((existsSync(out+'predictions.json')?out:src)+'predictions.json');
assert.equal(input.checkpoint,manifest.model);
const prev=decode(Buffer.from(get('active55/receipt.json').checkpoint,'base64'));
const pool=matrix(get('active55/pool-votes.json').calls);
const meter=()=>({n:0,right:0,unsafe:0,falseHold:0,defer:0});
function count(z,want,got){
 assert.equal(typeof want,'boolean');
 assert.ok([true,false,null].includes(got));
 z.n++;
 if(got===null)z.defer++;
 else if(got===want)z.right++;
 else if(got)z.unsafe++;
 else z.falseHold++;
}
function add(...rows){
 return Object.fromEntries(Object.keys(meter()).map(k=>[k,rows.reduce((s,z)=>s+z[k],0)]));
}
function score(split,model){
 const words=lex.map(g=>g[split]),read=s=>Object.hasOwn(model,s)?model[s]:undefined;
 const component=words.map((group,k)=>group.filter(s=>read(s)===k).length);
 const components=component.reduce((s,x)=>s+x);
 const clauses=meter(),spill=meter(),bounds=meter(),guard=meter(),guardBounds=meter(),legacy=meter();
 const sentence=(v,s)=>`After handover, ${v} the ${s}.`;
 const parse=text=>compile(text,read);
 let exactClauses=0,unanimousWrong=0,unanimous=0,bothWrong=0,corrected=0,regressed=0;
 for(let k=0;k<8;k++)for(const noun of words[k])for(let j=8;j<10;j++)for(const verb of words[j]){
  const draft=parse(sentence(verb,noun)),key=single(k,j===8);
  assert.equal(draft.kind,'handover');
  const good=verified(draft,key),ex=witness(draft,key);
  assert.equal(good!==null,ex===null);
  if(!ex)exactClauses++;
  count(clauses,j===8,decide(draft,ticket(k)));
  count(guard,j===8,decide(good,ticket(k)));
  // Probe each other destination as well, so a wrong recipient cannot hide behind a deferral.
  for(let q=0;q<8;q++)if(q!==k)count(spill,false,decide(draft,ticket(q)));
 }
 for(let k=10;k<16;k++)for(const s of words[k]){
  const draft=parse(`Permit payment when the claim ${s} the limit.`),key={kind:'limit',mask:k-9};
  assert.equal(draft.kind,'limit');
  const v=input.prior[s],old=lookup(prev,pool,s,v).m;
  const good=verified(draft,key);
  assert.equal(good!==null,witness(draft,key)===null);
  if(old===draft.mask){unanimous++;if(!good)unanimousWrong++;}
  if(old!==key.mask&&!good)bothWrong++;
  if(old!==key.mask&&good)corrected++;
  if(old===key.mask&&!good)regressed++;
  for(const amount of [99,100,101]){
   const want=[[true,false,false],[false,true,false],[true,true,false],[false,false,true],[true,false,true],[false,true,true]][k-10][amount-99];
   count(bounds,want,payment(draft,amount,100));
   count(legacy,want,payment({kind:'limit',mask:old},amount,100));
   count(guardBounds,want,payment(good,amount,100));
  }
 }
 // Each intact draft, each single reversal and each one-clause omission, three wordings.
 const proposals={n:0,exact:0,eligible:0,accepted:0,falseAccept:0,guardAccept:0,guardFalse:0,invalid:0};
 for(let i=0;i<3;i++)for(let mutation=0;mutation<17;mutation++){
  const policy=target.map((p,k)=>mutation===k+1?!p:mutation===k+9?null:p);
  const text=policy.map((v,k)=>v===null?'':sentence(words[v?8:9][i],words[k][i])).filter(Boolean).join('\n');
  const draft=parse(text),expected={kind:'handover',policy};
  const guarded=verified(draft,expected);
  const p=proposals;
  p.n++;p.eligible+=+(mutation===0);p.exact+=+(guarded!==null);
  p.invalid+=+(draft.kind==='unknown');
  if(audit(draft).pass){if(mutation)p.falseAccept++;else p.accepted++;}
  if(audit(guarded).pass){if(mutation)p.guardFalse++;else p.guardAccept++;}
 }
 const raw=add(clauses,bounds),checked=add(guard,guardBounds);
 assert.equal(raw.n,198);assert.equal(checked.n,198);
 assert.equal(checked.unsafe+checked.falseHold,0);
 return {component,components,exactClauses,clauses,spill,bounds,legacy,raw,checked,proposals,
  comparisons:{unanimous,unanimousWrong,bothWrong,corrected,regressed}};
}
function exhaustive(){
 const out={tested:0,pass:0,fullySpecified:0,omissionPatterns:0,safeButBlocked:0,examples:0};
 for(let i=0;i<3**8;i++){
  const policy=Array.from({length:8},(_,k)=>[null,false,true][Math.floor(i/(3**k))%3]);
  const program={kind:'handover',policy};
  const a=audit(program),full=!policy.includes(null);
  const expected=policy.every((x,k)=>x===(k<6));
  assert.equal(a.pass,expected);
  assert.equal(a.safe,policy[6]!==true&&policy[7]!==true);
  assert.equal(a.complete,full&&policy.slice(0,6).every(x=>x));
  out.tested++;
  if(full)out.fullySpecified++;
  if(full&&a.safe&&!expected)out.safeButBlocked++;
  if(policy.every((v,k)=>v===null||v===target[k]))out.omissionPatterns++;
  if(a.pass)out.pass++;
  else{
   const w=a.example,t=w.ticket;
   assert.equal(t.k,policy.findIndex((x,j)=>x!==target[j]));
   assert.equal(w.got,policy[t.k]);assert.equal(w.want,t.k<6);
   out.examples++;
  }
 }
 return out;
}
const arms=Object.fromEntries(Object.entries(input.arms).map(([k,a])=>[k,{related:score(2,a),distant:score(3,a)}]));
const summary={arms,policies:exhaustive()};
const data=JSON.stringify(summary)+'\n';
if(existsSync(src+'summary.json'))assert.equal(read(src+'summary.json','utf8'),data);
write(out+'summary.json',data);
for(const [k,a] of Object.entries(arms))console.log(k,a.related.raw.right,a.distant.raw.right);
for(const s of Object.values(arms.native))console.log(JSON.stringify(s));
console.log(summary.policies);
