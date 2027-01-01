import Debug "mo:core/Debug";
import Char "mo:core/Char";
import M "../calibrate95/Learn";
import D "../build/95/Data";
let m=M.fit();
for(i in D.probes.keys())assert M.forecast(m,D.probes[i])==D.answers[i];
var chunk="";
for(c in M.serial(D.tag,m).chars()){
 if(c=='\n')chunk#="|" else chunk#=Char.toText(c);
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
