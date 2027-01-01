import Text "mo:core/Text";
import Debug "mo:core/Debug";
import N "../semantics73/Network";
import C "../semantics73/Check";
import D "../build/73/Data";
let a=N.fit(D.training);
for(row in D.training.values())assert N.classify(a,row.1)==N.learn(row.0);
assert N.learn([0,1])==6 and N.learn([0,1,0,1,0,1,0,0])==6;
let v=[0,0,0,0,0,0,0,0,0,0];
let facts=[1,0,0];
let observations=[0,1,0,1,0,1,0,1];
assert C.verify({forms=[[[0,10,1,9]]];observations;facts;v})==[0,0,0,34,34];
assert C.verify({forms=[[[0,10,1,9]]];observations=[];facts;v})==[3,2,2];
assert C.verify({forms=[[[2,0],[3,0]]];observations;facts;v})==[1,2,2,170,85];
assert C.verify({forms=[[[0,0]],[[0,1]]];observations;facts;v})==[2,2,2,170,170,204,204];
var chunk="";
for(c in N.serialize(D.tag,a).chars()){
 if(c=='\n')chunk#="|" else chunk#=Text.fromChar(c);
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
