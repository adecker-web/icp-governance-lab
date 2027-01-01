import Debug "mo:core/Debug";
import Char "mo:core/Char";
import M "../forecast87/Learn";
import D "../build/87/Data";
let m=M.fit(M.unpack(D.fit,26),M.unpack(D.feedback,26),M.unpack(D.cal,26),M.unpack(D.docs,24));
for(i in D.probes.keys())assert M.forecast(m,D.probes[i])==D.answers[i];
var chunk="";
for(c in M.serial(D.tag,m,D.forward).chars()){
 if(c=='\n')chunk#="|" else chunk#=Char.toText(c);
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
