import Char "mo:core/Char";
import Debug "mo:core/Debug";
import N "../equivalence74/Network";
import C "../equivalence74/Check";
import D "../build/74/Data";
let model=N.train(D.training,D.width,D.count);
let source=D.cases[0];
let q:C.Request={id=0;text=source.text;examples=source.examples;facts=[0,0,0];proof=[[8],[8]];stop=0};
assert C.resolve(D.cases,q)==[2,0,1];
assert C.resolve(D.cases,{q with text="Proceed if A."})==[2,2,5];
assert C.resolve(D.cases,{q with examples=[]})==[2,2,5];
assert C.resolve(D.cases,{q with examples=[0,1,0,1,0,1,0,1]})==[2,2,5];
assert C.resolve(D.cases,{q with facts=[0,0,2]})==[2,2,4];
assert C.resolve(D.cases,{q with proof=[[0],[0]]})==[2,2,6];
assert C.resolve(D.cases,{q with stop=1})==[1,1,2];
assert C.resolve(D.cases,{q with stop=2})==[2,2,2];
assert C.resolve(D.cases,{q with id=108})==[2,2,5];
assert not C.equivalent([[8],[8]],[0,0,0,17,17,17,21]);
assert not C.equivalent([[8],[8]],[0,0,0,17,17,21,17]);
assert not C.equivalent([[27],[8]],[0,0,0,17,17]);
assert not C.equivalent([[8],[8]],[1,2,2,17,17]);
for((x,y) in D.training.values())assert N.classify(model,[x],D.width,D.count)==[y];
var chunk="";
for(c in N.serialize(D.tag,model).chars()){
 if(c=='\n')chunk#="|" else chunk#=Char.toText(c);
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
