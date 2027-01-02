import Debug "mo:core/Debug";
import Char "mo:core/Char";
import D "../build/115/Data";
import R "../evidence115/Review";
let scope=R.count(D.roster,D.cutoff);
let analysis=R.run(D.regional,D.history,scope,D.swap,D.filed,D.duration);
assert scope==[56,42,26,10];
assert R.price(D.regional,24,19497,20000)==analysis[2];
assert R.price(D.regional,24,30000,20000)[3] < analysis[2][3];
assert R.price(D.regional,24,1,1)==[];
assert R.price(D.regional,61,20000,10000)==[];
assert R.price([],12,10000,10000)==[];
assert R.price([[13,1,1,14]],1,1,1)==[];
assert R.price([[12,1,2,14]],1,7,1)==[12,12,24,171428571,342857143];
assert R.fee([1,0,1],10,10000)==[];
assert R.fee(scope,1,0)==[];
assert R.fee(scope,1,10001)==[];
assert R.fee(scope,42,10000)==[1,2];
assert R.fee(scope,42,5000)==[2,4];
var chunk="";
for(c in R.serial(D.seal,analysis).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
