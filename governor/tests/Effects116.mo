import Debug "mo:core/Debug";
import Char "mo:core/Char";
import D "../build/116/Data";
import R "../effects116/Replay";
let analysis=R.run(D.history,D.quotes,D.days,D.outside,D.window,D.delay);
assert analysis[0]==[365,1239,944,2601,1095,2,163636944];
assert R.project(D.history,D.quotes,9999,25)==[];
assert R.project(D.history,D.quotes,30001,25)==[];
assert R.project(D.history,D.quotes,20000,40)==[];
assert R.timing(4,4)==[4,4,0,0,0];
assert R.timing(100,1)==[100,1,1,99,0];
assert R.timing(1,2592001)==[];
assert R.settle([[0,3,3,1,1,0]],10000,10000,25)==[40000,50000];
assert R.settle([[0,3,3,1,1,1]],10000,10000,0)==[60000,70000];
assert R.settle([[0,3,3,1,1,1]],10000,20000,50)==[15000,15000];
var chunk="";
for(c in R.serial(D.seal,analysis).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
