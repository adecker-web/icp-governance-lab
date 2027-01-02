import Debug "mo:core/Debug";
import Char "mo:core/Char";
import D "../build/124/Data";
import L "../rebuild124/Review";
let r=L.run(D.evidenceRows,D.tests,D.paths,D.extra,D.context);
assert r.files.size()==73 and r.tests.size()==22 and r.paths.size()==2;
assert r.summary[0]==[73,50,49,49,49,1,23,2,1,1];
assert r.summary[1]==[22,8,14,13,9,22,0,22,0,5,5];
assert r.summary[2]==[28,27,145778,0,197];
assert r.summary[3]==[36,36,18,18,30,6,36,0];
assert r.paths==[[137919,167,1,-1,0],[137920,167,0,167,29]];
assert L.decide(1,1,1,0)==[1,0] and L.decide(1,1,1,1)==[1,1];
assert L.decide(0,-1,1,1)==[-1,0] and L.decide(1,1,1,-1)==[-1,0];
assert L.decide(2,1,1,1)==[] and L.decide(1,1,1,-2)==[];
var chunk="";
for(c in L.serial(D.seal,r).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
