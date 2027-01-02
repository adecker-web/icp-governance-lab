import Debug "mo:core/Debug";
import Char "mo:core/Char";
import D "../build/118/Data";
import L "../prediction118/Learn";
let r=L.train(D.rows);
assert r.forecasts.size()==18 and r.tests.size()==252 and r.summary.size()==18;
assert r.forecasts[13][5]==63 and r.forecasts[13][12]==57;
assert L.trace(r,18)==[] and L.trace(r,13).size()==7;
assert L.score(r,0,-1)==[] and L.score(r,18,0)==[];
assert L.score(r,13,63)==[0,1,1,1];
assert L.errors([3,2,4,1,5],1)==[2,1,3,1];
assert L.errors([3,2,4,1,5],6)==[3,4,2,0];
assert L.errors([3,2,4,5,1],2)==[];
var chunk="";
for(c in L.serial(D.seal,r).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
