import Debug "mo:core/Debug";
import Char "mo:core/Char";
import D "../build/129/Data";
import L "../reader129/Review";
let r=L.run(D.evidenceRows,D.tests,D.paths,D.extra,D.context);
assert r.files.size()==87 and r.tests.size()==92 and r.paths.size()==173 and r.extra.size()==92;
assert r.summary[2]==[87,66,21,0,30,13,30,30];
assert r.summary[5]==[92,82,10,0,41,5,41,41];
assert r.summary[9]==[92,83,9,0,40,6,40,40];
assert r.summary[14]==[173,109,4041312056,3201191733,3279616341];
assert r.summary[15]==[0,0];
assert L.decide(1,1,1,1)==[1,1] and L.decide(1,1,1,0)==[1,0];
assert L.decide(1,0,1,1)==[0,0] and L.decide(-1,0,1,1)==[-1,-1];
assert L.decide(2,1,-1,1)==[] and L.decide(1,1,1,2)==[];
var chunk="";
for(c in L.serial(D.seal,r).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
