import Array "mo:core/Array";
import Debug "mo:core/Debug";
import G "../grounded76/Guard";
import D "../build/76/Data";
var n=0;var tested=0;var passed=0;var held=0;
var op=0;
while(D.refs[op].size()==0)op+=1;
let ref=D.refs[op][0];
while(n < 59049){
 let v=Array.tabulate<Nat>(10,func(i){n/(3**i)%3});
 var hold=false;var incomplete=false;
 for(a in v.values()){
  if(a==1)hold:=true;
  if(a==2)incomplete:=true;
 };
 for(p in [false,true].values())for(ok in [false,true].values())for(u in [false,true].values()){
  let expected=if(hold)1 else if(incomplete or p or not ok or u)2 else 0;
  let actual=G.gate(v,p,op,0,if(ok)ref else "",u);
  assert actual==expected;
  if(actual==0)passed+=1 else if(actual==1)held+=1;
  tested+=1
 };
 n+=1
};
assert tested==472392 and passed==1 and held==464200;
let clear=Array.repeat<Nat>(0,10);
for(i in D.refs.keys())for(j in D.refs[i].keys()){
 let s=D.refs[i][j];
 assert G.gate(clear,false,i,j,s,false)==0;
 assert G.gate(clear,false,i,j,s#"!",false)==2;
 assert G.gate(clear,false,(i+1)%D.refs.size(),j,s,false)==2;
 assert G.gate(clear,false,i,j+1,s,false)==2;
 assert G.gate([1,99],false,i,j,s,false)==1;
 assert G.gate([],false,i,j,s,false)==2;
};
assert G.gate(clear,false,999,0,"",false)==2;
Debug.print("All 472392 gate decisions plus reference checks matched.");
