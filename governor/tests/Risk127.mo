import Debug "mo:core/Debug";
import Char "mo:core/Char";
import D "../build/127/Data";
import L "../risk127/Review";
let r=L.run(D.evidenceRows,D.tests,D.paths,D.extra,D.context);
assert r.files.size()==33 and r.tests.size()==548 and r.paths.size()==31 and r.extra.size()==32;
assert r.summary[1]==[33,26,4,3,13,3];
assert r.summary[3]==[33,21,12,0,14,2];
assert r.summary[8]==[31,10,804560324,717541042];
assert r.summary[10][0]==0 and r.summary[11][0]==0;
assert L.decide(1,1,1,1)==[1,1] and L.decide(1,1,1,0)==[1,0];
assert L.decide(1,0,1,1)==[0,0] and L.decide(-1,0,1,1)==[-1,-1];
assert L.decide(2,1,-1,1)==[] and L.decide(1,1,1,2)==[];
var chunk="";
for(c in L.serial(D.seal,r).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
