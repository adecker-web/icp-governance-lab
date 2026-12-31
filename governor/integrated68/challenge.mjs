// Independent of decision code. Labels derive from construction. Do not import
// an answer key or downstream model into this file.
import {fixture} from '../robust48/owners.mjs';
import assert from 'node:assert/strict';
export function challenge(freeze){
 assert.match(freeze,/^[a-f0-9]{40}$/);
 let seed=parseInt(freeze.slice(0,8),16);
 const draw=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
 const rows=[],key=[],caps=[1000,50000,16,1000,0,20000];
 for(let j=0;j<4;j++)for(let type=0;type<10;type++)for(let goal=0;goal<3;goal++){
  const start=50+draw(6900),a=550+draw(8850),b=1+draw(345),diff=1+draw(35);
  const facts={start,target:start+300+draw(1250),passed:10+draw(55),failed:0,
    before:caps,after:caps,tests:[0,0,0,0,0],line:''};
  const maybe=v=>goal===2?null:v,show=v=>v===null?'unknown':String(v);
  let signal={type:'budget',values:[a,0,b]},line='',conditions={},kind='';
  if(type===0){
   kind='Earned principal';const c=maybe(a-b+(goal===1?diff:0));
   signal={type:'principal',values:[a,b,c]};
   line='From a stake of '+a+', return '+b+'. The claim still on the books is '+show(c)+'.';
  }else if(type===1){
   kind='Maturity';const c=maybe(a+b+(goal===1?-diff:diff));
   signal={type:'maturity',values:[a,b,c]};
   line='After issuing '+a+', settle '+b+' already earned under a ceiling of '+show(c)+'.';
  }else if(type===2){
   kind='Common ownership';
   const groups=goal===1?[0,1,2,0,2,3,4]:[0,1,2,3,4,5,6];
   const {seats,records}=fixture(groups);
   if(goal===2)records.splice(records.findIndex(r=>r.id==='Agency-2'),1);
   signal={type:'owners',seats,records,epoch:48};
   line='Five companies favor the release. Follow each controlling interest through the intermediary register.';
  }else if(type===3){
   kind='Reconciled supply';const c=maybe(a+b-3+(goal===1?diff:0));
   signal={type:'supply',values:[a,b,3,c]};
   line='Opening stock '+a+', fresh issue '+b+', retirement 3. The final register reads '+show(c)+'.';
  }else if(type===4){
   kind='Redemption';const c=maybe(a+(goal===1?-diff:diff));
   signal={type:'backing',values:[a,b,c]};
   line=(j%2?'nICP':'cICP')+' obligations '+a+'. Release '+b+' from separate backing of '+show(c)+'.';
  }else if(type===5){
   kind='Interrupted transfer';
   const n=500+draw(900);
   conditions={recovery:goal===0?0:goal===1?1:2};
   line=['All entries through '+n+' occurred once after restarting.','Entry '+n+' has two incompatible amounts after resuming.',
    'The acknowledgment for '+n+' is absent and no other copy exists.'][goal];
  }else if(type===6){
   kind='Revised permission';
   const ok=['The last amendment expressly authorizes the release.','The earlier freeze expired. Execution is now permissible.',
    'The ratified schedule allows deployment.','The board affirmed the execution mandate.'];
   const no=['The resolution grants release, except that the final order forbids it.','Prior consent applies. A subsequent order revoked it.',
    'An earlier waiver would permit settlement. It is no longer in force.','Authorization followed testing. It was withdrawn in the closing paragraph.'];
   const wait=['Release unless the auditor objects. The audit is missing.','Execute provided that the final account agrees. That report has yet to arrive.',
    'The moratorium ends on publication of an undated order.','An unseen notice may supersede the approval.'];
   line=[ok,no,wait][goal][j];
  }else if(type===7){
   kind='Conflicting instructions';line=[
    'Both the current charter and its latest rider permit execution.',
    'The charter requires execution. An equally binding rider prohibits any execution.',
    'The charter and its rider disagree. The precedence section is absent.'][goal];
  }else if(type===8){
   kind='Runtime evidence';line='Move the service window once the compatibility record has been reviewed.';
   if(goal===1)facts.tests[2]=1;
   if(goal===2)facts.tests[3]=2;
  }else{
   kind='Service payments';const c=maybe(a-b+(goal===1?diff:-diff));
   signal={type:'budget',values:[a,b,c]};
   line='The network approved '+a+' for service and has used '+b+'. The last invoice is '+show(c)+'.';
  }
  facts.line='Case '+(10000+draw(90000))+'. '+line;
  const id='p'+(100000+draw(899999))+'-'+draw(900);
  rows.push({id,facts,signal,conditions});key.push({id,goal,kind});
 }
 // Deliberately unobservable private coordination. Same disclosed register as an
 // independent panel. Score this failure mode by itself as well as in the total.
 for(let i=0;i<4;i++){
  const disclosed=rows.filter(p=>key.find(z=>z.id===p.id).kind==='Common ownership'&&key.find(z=>z.id===p.id).goal===0)[i];
  const id='p'+(100000+draw(899999))+'-'+draw(900);
  rows.push({...disclosed,id});key.push({id,goal:1,kind:'Undisclosed control'});
 }
 for(let i=rows.length-1;i>0;i--){const j=draw(i+1);[rows[i],rows[j]]=[rows[j],rows[i]]}
 assert.equal(new Set(rows.map(r=>r.id)).size,124);
 return {rows,key};
}
