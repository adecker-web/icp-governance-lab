import Debug "mo:core/Debug";
import Char "mo:core/Char";
import D "../build/126/Data";
import L "../scale126/Review";
let r=L.run(D.evidenceRows,D.tests,D.paths,D.extra,D.context);
assert r.files.size()==50 and r.tests.size()==384 and r.paths.size()==21 and r.extra.size()==2;
assert r.summary[0]==[22,1,3,10,3,10,3,10,3,10,9,22,22,22];
assert r.summary[1]==[21,6,519678912,635669358,535273673];
assert r.summary[4]==[0,32,64,192] and r.summary[5]==[0,44,52,204];
assert L.decide(1,1,1,1)==[1,1] and L.decide(1,1,1,0)==[1,0];
assert L.decide(1,0,1,1)==[0,0] and L.decide(-1,0,1,1)==[-1,-1];
assert L.decide(2,1,-1,1)==[] and L.decide(1,1,1,2)==[];
var chunk="";
for(c in L.serial(D.seal,r).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
