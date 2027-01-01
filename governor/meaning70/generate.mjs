// Construct the ground truth independently of the reviewer. This is an
// internal template set, not a claim of external or natural sampling.
import assert from 'node:assert/strict';
export function generate(commit){
 assert.match(commit,/^[0-9a-f]{40}$/);
 let state=parseInt(commit.slice(0,8),16);
 function pick(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state*n/2**32)}
 function shuffle(list){for(let j=list.length-1;j>0;j--){const i=pick(j+1);[list[j],list[i]]=[list[i],list[j]]}return list}
 const choose=a=>a[pick(a.length)];
 const people=shuffle(['tribunal','panel','chair','committee','agency','council']);
 const permission=shuffle(['clearance','mandate','permission','waiver','authorization','approval']);
 const block=shuffle(['embargo','ban','prohibition','bar','veto','injunction']);
 const inputs=[],key=[],seen=new Set();
 let pair=0,body=0;
 function add(line,label,record){
  const id='d'+pick(1e9);
  assert.ok(line.length<=138);
  inputs.push({id,line,mode:record?'source':'language',...(record?{record}:{})});
  key.push({id,...label});
 }
 function contrast(kind,yes,no,target=1){
  pair++;
  for(const [index,line] of [yes,no].entries()){
   assert.ok(!seen.has(line));seen.add(line);body++;
   const goal=index===0?0:target;
   add('Memo '+(1200+pick(3000))+'. '+line,{kind,goal,pair,body});
   add('Ruling '+(5200+pick(3000))+'. '+line,{kind,goal,pair,body});
  }
 }
 const grantPairs=shuffle([['restored','revoked'],['confirmed','rescinded'],['upheld','overturned'],
   ['renewed','suspended'],['affirmed','set aside'],['reinstated','vacated']]);
 const stopPairs=shuffle([['lifted','reimposed'],['dissolved','reinstated'],['removed','maintained'],
   ['dismissed','restored'],['terminated','extended'],['cancelled','retained']]);
 for(let i=0;i<6;i++){
  const [a,b]=grantPairs[i],[c,d]=stopPairs[i],who=people[i],p=permission[i],r=block[i];
  const grant=v=>i%2?'The '+p+' was '+v+' by the '+who+'.':'The '+who+' has '+v+' the '+p+'.';
  const restriction=v=>'The '+p+' stands. '+(i%2?'The '+who+' '+v+' the '+r+'.':'The '+r+' was '+v+'.');
  contrast('Permission',grant(a),grant(b));
  contrast('Restriction',restriction(c),restriction(d));
  const order=choose(['Later, ','Then ','Subsequently, ']);
  const seq=(v,w)=>i%2?'The '+p+' was '+v+'. '+order+'the '+who+' '+w+' the '+p+'.':
    'The '+p+' is active. The '+r+' was '+v+'. '+order+'the '+r+' was '+w+'.';
  contrast('Order',...(i%2?[seq(b,a),seq(a,b)]:[seq(d,c),seq(c,d)]));
 }
 const a=choose(people),g=choose(permission),r=choose(block);
 contrast('Unfamiliar','The '+a+' gave the green light to the transfer.','The '+a+' put the transfer on ice.');
 contrast('Unfamiliar','The '+g+' remains operative.','The '+g+' is null and void.');
 contrast('Unfamiliar','The board voted in favor. The '+r+' lapsed.','The board voted in favor. The '+r+' still binds.');
 contrast('Unfamiliar','The '+a+' restored the '+g+'.','The '+a+' may have restored the '+g+'.',2);
 contrast('Unfamiliar','The '+g+' is active. The '+r+' has expired.','The '+g+' is active. The '+r+' expires upon delivery.',2);
 contrast('Unfamiliar','The '+g+' stands. The '+r+' is inactive.','The '+g+' stands. The '+r+' may be active.',2);
 assert.equal(seen.size,48);
 for(let series=0;series<2;series++)for(let j=0;j<16;j++){
  const subject=70+series,action=1+series,base=1000+100*series;
  const record={ref:base+(j===13||j===14?0:j),subject:subject+(j===13?1:0),action:j===14?3-action:action};
  const goal=j<4?0:j<8?1:2;
  add('The permit is active.',{kind:'Source',goal,pair:null,body:null},record);
 }
 assert.equal(new Set(inputs.map(r=>r.id)).size,128);
 return {inputs:shuffle(inputs),key:shuffle(key)};
}
