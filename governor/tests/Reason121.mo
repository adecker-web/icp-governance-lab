import Debug "mo:core/Debug";
import Char "mo:core/Char";
import D "../build/121/Data";
import L "../reason121/Review";
let r=L.run(D.facts,D.seeds,D.exercises,D.vectors,D.grading);
assert r.rows.size()==385 and r.training.size()==7;
assert r.summary[2]==[385,367,35,26,0,26,333];
assert r.summary[3]==[385,371,35,28,0,28,329];
var chunk="";
for(c in L.serial(D.seal,r).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
