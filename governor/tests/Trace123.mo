import Debug "mo:core/Debug";
import Char "mo:core/Char";
import D "../build/123/Data";
import L "../trace123/Review";
let r=L.run(D.programs,D.machines,D.cases);
assert r.files.size()==73 and r.installs.size()==50 and r.cases.size()==26;
assert r.summary[0]==[73,73,73,50,72,49,1,67,44,43,67,1,66];
assert r.summary[1]==[22,22,22,22,22,22,0,21,21,21,21,0,21];
assert r.summary[2]==[50,35,34,26,0,2];
assert L.decide(0,-1,1,1)==[-1,0] and L.decide(1,1,1,0)==[1,0];
assert L.decide(2,1,1,1)==[] and L.decide(1,1,1,-1)==[];
var chunk="";
for(c in L.serial(D.seal,r).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
