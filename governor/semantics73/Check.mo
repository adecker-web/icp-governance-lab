import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import N "./Network";
import Safety "../integrated68/Safety";
module {
 public type V=N.V;
 public type Query={forms:[[V]];observations:V;facts:V;v:V};
 // One whole, parenthesized reading per alternative. Operators 6..9 are
 // negation, conjunction, disjunction, exception. 10 is the registry term.
 func eval(r:V,s:Nat,h:Nat):Bool{
  assert r.size()>=2 and r.size()<=32 and r[0]<=3;
  let stack=VarArray.repeat<Bool>(false,32);var d=0;var j=1;
  while(j < r.size()){
   let op=r[j];j+=1;
   if(op < 6 or op==10){
    stack[d]:=N.bit(if(op==10)h else op,s);d+=1
   }else if(op==6){assert d>=1;stack[d-1]:=not stack[d-1]}
   else{
    assert d>=2 and op<=9;d-=1;
    let a=stack[d-1];let b=stack[d];
    stack[d-1]:=if(op==7){a and b}else if(op==8){a or b}else{a and not b}
   }
  };assert d==1;stack[0]
 };
 public func verify(q:Query):V{
  let prior=Safety.evaluate(q.v);assert prior.size()==2;
  assert q.forms.size()<=14 and q.facts.size()==3;
  let term=N.learn(q.observations);var needed=false;
  for(rules in q.forms.values()){
   assert rules.size()>=1 and rules.size()<=3;
   for(r in rules.values()){
    assert r.size()<=32;
    for(op in r.values())if(op==10)needed:=true
   }
  };
  for(f in q.facts.values())assert f<=2;
  if(q.forms.size()==0 or (needed and term==6))return [3,2,Safety.join(prior[1],2)];
  let bounds=VarArray.repeat<Nat>(0,2*q.forms.size());
  var status=0;var yes=true;var no=true;
  for(i in q.forms.keys()){
   var lo=0;var hi=0;
   for(s in [0,1,2,3,4,5,6,7].values()){
    var permit=true;var refuse=true;
    for(r in q.forms[i].values()){
     let ok=eval(r,s,term);
     if((r[0]==0 or r[0]==1) and not ok)permit:=false;
     if((r[0]==0 or r[0]==2) and ok)refuse:=false;
     if(r[0]==3 and ok)permit:=false
    };
    if(not refuse)lo+=2**s;
    if(permit)hi+=2**s;
    if(not permit and not refuse and status==0)status:=1;
    var possible=true;
    for(j in q.facts.keys())if(q.facts[j] < 2 and q.facts[j]!=s/(2**j)%2)possible:=false;
    if(possible){if(refuse)yes:=false;if(permit)no:=false}
   };
   bounds[2*i]:=lo;bounds[2*i+1]:=hi;
   if(lo!=bounds[0] or hi!=bounds[1])status:=2
  };
  let answer=if(status!=0)2 else if(yes)0 else if(no)1 else 2;
  Array.concat<Nat>([status,answer,Safety.join(prior[1],answer)],VarArray.toArray(bounds))
 }
}
