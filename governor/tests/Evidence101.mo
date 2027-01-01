import Char "mo:core/Char";
import Debug "mo:core/Debug";
import M "../evidence101/Learn";
import D "../build/101/Data";
let m=M.fit(D.lessons);
assert M.predict(m.w,[])==[0];
assert M.predict(m.w,[2,5000,5001,4500,5100,1,1,1,0])==[0];
assert M.predict(m.w,[0,5000,4000,4500,5100,1,1,1,0])==[1,5000,4000];
var chunk="";
for(c in M.serial(D.rule,m,D.keys,D.rows).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
