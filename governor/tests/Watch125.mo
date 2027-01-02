import Debug "mo:core/Debug";
import Char "mo:core/Char";
import D "../build/125/Data";
import L "../watch125/Review";
let r=L.run(D.evidenceRows,D.tests,D.paths,D.extra,D.context);
assert r.files.size()==8 and r.tests.size()==124 and r.paths.size()==10 and r.extra.size()==200;
assert r.summary[0]==[8,8,8,10,1,1,9,1,4,200,0];
assert r.summary[4]==[101,8,7,51] and r.summary[7]==[101,0,11,63];
assert r.summary[8]==[145778,0,3];
assert L.decide(3900,100,200,3599)==[3600,1] and L.decide(3899,100,200,3599)==[3599,0];
assert L.decide(300,100,200,0)==[0,0] and L.decide(301,100,200,0)==[1,1];
assert L.decide(2,1,-1,1)==[] and L.decide(1,1,1,3600)==[];
var chunk="";
for(c in L.serial(D.seal,r).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
