import Char "mo:core/Char";
import Debug "mo:core/Debug";
import M "../transfer105/Learn";
import D "../build/105/Data";
let m=M.fit(D.lessons);
assert M.predict(m,[])==[0];
assert M.predict(m,[1,2,0,1,5000])==[0];
assert M.predict(m,[1,2,1,5000,5001])==[0];
assert M.predict(m,[1,0,0,5000,2000,0,0])[1]==5000;
var chunk="";
for(c in M.serial(D.rule,m,D.keys,D.rows).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
