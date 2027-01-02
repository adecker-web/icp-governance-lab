import Char "mo:core/Char";
import Debug "mo:core/Debug";
import M "../mix108/Learn";
import D "../build/108/Data";
let m=M.fit(D.lessons);
assert M.predict(m,[])==[0];
assert M.predict(m,[1,2,0,1,5000])==[0];
assert M.predict(m,[1,2,1,5000,5001])==[0];
assert m.size()==44;
assert M.predict(m,[3,8000,6500,0,1666800,1,3,35,8,35,8,3,1])[2]>=6500;
assert M.predict(m,[3,4000,6500,0,1666800,1,3,35,8,35,8,3,1])[2]==4000;
assert M.predict(m,[0,8000,6500,0,1666800,1,3,35,8,35,8,3,1])==[0];
assert M.predict(m,[0,8000,6500,0,1666800,0,0,0,47,47])[2]==6500;
var chunk="";
for(c in M.serial(D.rule,m,D.keys,D.rows).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
