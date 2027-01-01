import Debug "mo:core/Debug";
import Char "mo:core/Char";
import M "../predictive86/Learn";
import D "../build/86/Data";
let m=M.fit(M.unpack(D.fit,19),M.unpack(D.cal,19),M.unpack(D.bits,128),D.weights);
for(i in D.probes.keys())assert M.forecast(m,D.probes[i])==D.answers[i];
var chunk="";
for(c in M.serial(D.tag,m,D.forward).chars()){
 if(c=='\n')chunk#="|" else chunk#=Char.toText(c);
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
