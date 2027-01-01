// Exhaustively enumerate short typed histories with no dependence on the
// sentence parser. Compare against a third four-valued transition table.
import assert from 'node:assert/strict';
import {live} from '../meaning70/api.mjs';
import opening from '../meaning70/opening.json' with {type:'json'};
import {model} from '../meaning70/fit.mjs';
const lab=await live(opening.id),off=model.words.indexOf('revoked')+3,on=model.words.indexOf('restored')+3;
const alphabet=[[0,on],[0,off],[1,on],[1,off],[2,0]];
const rows=[],expected=[];
const v=Array(10).fill(0);
function extend(events,state,unknown){
 if(events.length===4)return;
 // State = one of no grant, active grant, cancelled grant, each with or
 // without an active ban. Once a parsing failure occurs it stays unresolved.
 const table=[[1,1,1,4,4,4],[2,2,2,5,5,5],[3,4,5,3,4,5],[0,1,2,0,1,2],[0,1,2,3,4,5]];
 for(const [i,change] of alphabet.entries()){
  const next=table[i][state],all=[...events,change],bad=unknown||i===4;
  rows.push({events:all,query:[],v});
  expected.push(bad?2:[2,0,1,1,1,1][next]);
  extend(all,next,bad);
 }
}
extend([],0,false);
const n=rows.length;
assert.equal(n,780);
for(const {ref,subject,action} of lab.book){
 for(const [subject2,action2] of [[subject,action],[subject+1,action],[subject,action+1]]){
  const index=ref%100;
  rows.push({v,events:[[0,1]],query:[ref,subject2,action2]});
  expected.push(subject!==subject2||action!==action2||index>=8?2:index<4?0:1);
 }
}
assert.equal(rows.length,858);
for(let j=0;j<rows.length;j+=128){
 const answers=await lab.check(rows.slice(j,j+128));
 assert.deepEqual(answers.map(r=>r.call),expected.slice(j,j+128));
}
console.log(n,'event histories and',rows.length-n,'record lookups match the independent table and Lab.');
