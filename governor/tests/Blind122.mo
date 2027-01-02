import Debug "mo:core/Debug";
import Char "mo:core/Char";
import D "../build/122/Data";
import L "../blind122/Review";
let r=L.run(D.calibration,D.first,D.firstKey,D.second,D.secondKey);
assert r.gate==[75,40,1] and r.first.size()==829 and r.second.size()==893;
assert r.summary[3]==[0,3,829,750,10,69];
assert r.summary[19]==[0,3,893,779,1,113];
assert L.fit([])==[101,40,0];
var chunk="";
for(c in L.serial(D.seal,r).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
