import Debug "mo:core/Debug";
import Char "mo:core/Char";
import O "../interactions78/Order";
import D "../build/78/Data";
let m=O.train(D.rows);
let clear=[0,0,0,0,0,0,0,0,0,0];
let replace=[[1],[1,2],[1,3]];
assert O.explore(replace)==[[0,1],[1,1,2],[2,1,2,3],[1,2,3],[2,2,1,2]];
assert O.explore([[1],[1,2],[1,3],[1,4],[1,5]]).size()==65;
assert O.explore([[1],[1,2],[1,3],[1,4],[1,5],[1,6]])==[];
assert O.explore([[1],[1,2],[2,1,0,3]])==[];
assert O.explore([[1,2],[2,1,1,3,1],[2,1,1,4,1]])[2]==[2,1,2];
assert O.explore([[1,2],[2,1,1,3,1],[2,1,1,4,2]])[2]==[2,1,2,3,4];
assert O.explore([[1,2,5000],[0,2,3,0]])[1]==[1,1];
assert O.gate(clear,false,false,replace)==2;
assert O.gate(clear,false,false,[[1],[1,2]])==0;
assert O.gate(clear,true,false,[[1],[1,2]])==2;
assert O.gate(clear,false,true,[[1],[1,2]])==2;
assert O.gate([1],true,true,[])==1;
assert O.forecast(m,[4,0,0])==[];
var chunk="";
for(c in O.serialize(D.tag,m).chars()){
 if(c=='\n')chunk#="|" else chunk#=Char.toText(c);
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
