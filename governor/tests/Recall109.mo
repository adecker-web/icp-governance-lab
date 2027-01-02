import Char "mo:core/Char";
import Debug "mo:core/Debug";
import M "../recall109/Learn";
import D "../build/109/Data";
let m=M.fit(D.lessons);
assert M.predict(m,[])==[0];
assert m.size()==54;
assert M.predict(m,[0,43200,9000,7000,0,47,7,8,4000,1,2,3,4])==[0];
assert M.predict(m,[0,0,7000,7001,0,47,7,8,4000,1,2,3,4])==[0];
assert M.predict(m,[0,0,9000,7000,7001,47,7,8,4000,1,2,3,4])==[0];
let out=M.predict(m,[0,0,9000,7000,0,0,7,8,4000,1,2,3,4]);
assert out[4]==2 and out[2]==7000;
var chunk="";
for(c in M.serial(D.rule,m,D.keys,D.rows).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
