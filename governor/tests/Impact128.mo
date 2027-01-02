import Debug "mo:core/Debug";
import Char "mo:core/Char";
import D "../build/128/Data";
import L "../impact128/Review";
let r=L.run(D.evidenceRows,D.tests,D.paths,D.extra,D.context);
assert r.files.size()==92 and r.tests.size()==8 and r.paths.size()==10 and r.extra.size()==92;
assert r.summary[0]==[92,84,6,2,43,3,43,44];
assert r.summary[1]==[92,67,25,0,39,7,39,39];
assert r.summary[6]==[0,8,184,82829125083,82829566455];
assert r.summary[7]==[10,5,2,3,21,0];
assert L.decide(1,1,1,1)==[1,1] and L.decide(1,1,1,0)==[1,0];
assert L.decide(1,0,1,1)==[0,0] and L.decide(-1,0,1,1)==[-1,-1];
assert L.decide(2,1,-1,1)==[] and L.decide(1,1,1,2)==[];
var chunk="";
for(c in L.serial(D.seal,r).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
