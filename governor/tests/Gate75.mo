import Array "mo:core/Array";
import R "../retrieval75/Rank";
import Debug "mo:core/Debug";
var n=0;var pass=0;var holds=0;var defers=0;
while(n < 59049){
 let v=Array.tabulate<Nat>(10,func(i){n/(3**i)%3});
 var hold=false;var incomplete=false;
 for(a in v.values()){
  if(a==1)hold:=true;
  if(a==2)incomplete:=true
 };
 let expected=if(hold)1 else if(incomplete)2 else 0;
 assert R.gate(v,false)==expected;
 assert R.gate(v,true)==(if(hold)1 else 2);
 if(expected==0)pass+=1 else if(expected==1)holds+=1 else defers+=1;
 n+=1
};
assert pass==1 and holds==58025 and defers==1023;
Debug.print("All 118098 gate decisions matched.");
