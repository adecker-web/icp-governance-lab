import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Int "mo:core/Int";
import Text "mo:core/Text";
import Blob "mo:core/Blob";
import VarArray "mo:core/VarArray";
import Safety "../integrated68/Safety";
module {
 public type V=[Nat];
 public type W=[Int];
 public type Lesson=([Nat],Blob);
 public type Model={dictionary:V;rounds:[W]};
 public type Query={rules:[V];facts:V;v:V};
 func x(s:Blob):W{
  assert s.size()==128;
  Array.map<Nat8,Int>(Blob.toArray(s),func(c){assert c==48 or c==49;if(c==49)1 else -1})
 };
 func literal(i:Nat,s:Nat):Bool{
  assert i < 6 and s < 8;
  (s/(2**(i%3))%2==1)!=(i>=3)
 };
 func firstFailure(i:Nat,r:V):?Nat{
  assert r.size()==3;
  for(j in r.keys()){
   assert r[j]<=1;
   if(literal(i,2**j)!=(r[j]==1))return ?j
  };null
 };
 func matchTerm(r:V):Nat{
  var answer=6;
  for(i in [0,1,2,3,4,5].values()){
   if(firstFailure(i,r)==null){assert answer==6;answer:=i}
  };
  assert answer < 6;answer
 };
 func top(w:W,a:W):Nat{
  var best=0;var high:Int=0;
  for(i in [0,1,2,3,4,5].values()){
   var score:Int=0;
   for(j in a.keys())score+=a[j]*w[128*i+j];
   if(i==0 or score > high){best:=i;high:=score}
  };best
 };
 public func classify(model:Model,s:Blob):Nat{top(model.rounds[3],x(s))};
 public func fit(rows:[Lesson]):Model{
  assert rows.size()==36;
  let dictionary=Array.map<Lesson,Nat>(rows,func(r){matchTerm(r.0)});
  let features=Array.map<Lesson,W>(rows,func(r){x(r.1)});
  let w=VarArray.repeat<Int>(0,768);
  let rounds=VarArray.repeat<W>([],4);
  for(epoch in rounds.keys()){
   for(k in rows.keys()){
    let i=(k*17+epoch*7)%36;
    let a=features[i];
    let guess=top(VarArray.toArray(w),a);
    switch(firstFailure(guess,rows[i].0)){
     case null {};
     case (?_) {
      for(j in a.keys()){
       w[128*guess+j]-=a[j];w[128*dictionary[i]+j]+=a[j]
      }
     }
    }
   };rounds[epoch]:=VarArray.toArray(w)
  };
  {dictionary;rounds=VarArray.toArray(rounds)}
 };
 public func serialize(tag:Text,model:Model):Text{
  var out="SSGI72 "#tag#"\n"#Text.join(Array.map<Nat,Text>(model.dictionary,Nat.toText).values(),",")#"\n";
  for(w in model.rounds.values())out#=Text.join(Array.map<Int,Text>(w,Int.toText).values(),",")#"\n";
  out
 };
 // Prefix mode, followed by 1..31 postfix tokens. Only term IDs and
 // four Boolean operations are admitted. No source text is executed.
 func formula(r:V,s:Nat,dict:V):Bool{
  assert r.size()>=2 and r.size()<=32 and r[0]<=3;
  let stack=VarArray.repeat<Bool>(false,32);var d=0;
  var j=1;
  while(j < r.size()){
   let op=r[j];j+=1;
   if(op < 36){stack[d]:=literal(dict[op],s);d+=1}
   else if(op==36){assert d>=1;stack[d-1]:=not stack[d-1]}
   else if(op==37 or op==38){
    assert d>=2;d-=1;
    stack[d-1]:=if(op==37){stack[d-1] and stack[d]} else {stack[d-1] or stack[d]}
   }else{
    assert op==39 and d>=3;d-=2;
    let a=stack[d-1];let b=stack[d];let c=stack[d+1];
    stack[d-1]:=(a and b) or (a and c) or (b and c)
   }
  };assert d==1;stack[0]
 };
 // Determine both possible answers independently for each world.
 public func verify(item:Query,model:Model):V{
  let fs=item.facts;let rules=item.rules;
  assert fs.size()==3 and rules.size() > 0 and rules.size()<=4;
  let prior=Safety.evaluate(item.v);assert prior.size()==2;
  var must=0;var may=0;var conflict=0;
  var yes=true;var no=true;
  for(s in [0,1,2,3,4,5,6,7].values()){
   var permit=true;var refuse=true;
   for(r in rules.values()){
    let ok=formula(r,s,model.dictionary);
    switch(r[0]){
     case 0 {if(ok)refuse:=false else permit:=false};
     case 1 {if(not ok)permit:=false};
     case 2 {if(ok)refuse:=false};
     case _ {if(ok)permit:=false}
    }
   };
   if(not refuse)must+=2**s;
   if(permit)may+=2**s;
   if(not permit and not refuse)conflict+=2**s;
   var possible=true;
   for(j in fs.keys()){
    assert fs[j]<=2;
    if(fs[j] < 2 and fs[j]!=(s/(2**j))%2)possible:=false
   };
   if(possible){if(refuse)yes:=false;if(permit)no:=false}
  };
  let call=if(conflict > 0)2 else if(yes)0 else if(no)1 else 2;
  [must,may,conflict,call,Safety.join(prior[1],call)]
 }
}
