import Debug "mo:core/Debug";
import Char "mo:core/Char";
import R "../retrieval75/Rank";
import D "../build/75/Data";
let model=R.train(D.rows);
assert R.gate([],false)==2;
assert R.gate([1,4],true)==1;
assert R.gate([0,0,0,0,0,0,0,0,0,0],false)==0;
assert R.gate([0,0,0,0,0,0,0,0,0,0],true)==2;
assert R.gate([0,0,1,0,0,0,2,0,0,0],true)==1;
assert R.gate([0,0,0,0,0,0,2,0,0,0],false)==2;
var chunk="";
for(c in R.serialize(D.tag,model).chars()){
 if(c=='\n')chunk#="|" else chunk#=Char.toText(c);
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
