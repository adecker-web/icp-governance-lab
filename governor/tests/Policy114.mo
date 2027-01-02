import Debug "mo:core/Debug";
import Char "mo:core/Char";
import Array "mo:core/Array";
import R "../policy114/Review";
import D "../build/114/Data";
let centers=R.fit(D.lessons);
let years=D.paths.map<R.Grid,R.Grid>(R.supply);
let examples=D.examples.map<R.Row,R.Grid>(func(x){R.critique(R.stress(x),144)});
assert R.classify(D.ridge,[])== -1;
assert R.classify(D.ridge,Array.repeat<Int>(1025,1152))== -1;
assert R.distances(centers,[],D.scale)==[];
assert R.distances(centers,D.lessons[0],D.scale).size()==6;
assert R.stress([])==[];
assert R.stress([0,5,1,0,5,0,0,5,1,1,1,1])==[];
assert R.stress([1,5,1,0,5,0,-1,5,1,1,1,1])==[];
assert R.critique([[0,0],[0,0]],0)[0]==[-1,-1,-1,2];
assert R.critique([[0,1],[0,-2]],0)[0]==[1,-1,0,2];
assert R.critique([[0,1],[0,2]],0)[0]==[1,1,1,2];
assert R.critique(R.stress([5,5,70,8,50,5,140,14,85,7,999999,25]),144)==examples[0];
assert years[4][0]==[1,-1,1,8];
assert years[5][0]==[1,1,1,8];
var chunk="";
for(c in R.serial(D.seal,centers,years,examples).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
