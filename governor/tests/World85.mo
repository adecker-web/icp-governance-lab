import Array "mo:core/Array";
import Debug "mo:core/Debug";
import Char "mo:core/Char";
import P "../adaptive81/Plan";
import D "../build/85/Data";
import M "../world85/Learn";
import W "../world85/World";
let models=[M.fit(D.bits,D.training),M.fit(D.bits,D.mature)];
for(i in D.probes.keys())assert W.advise(models,D.probes[i])==D.expected[i];
for(i in D.recoveries.keys())assert W.resume(models,D.recoveries[i][0],D.recoveries[i][1])==D.results[i];
var chunk="";
for(c in M.serial(D.tag,Array.concat<P.V>(models[0],models[1])).chars()){
 if(c=='\n')chunk#="|" else chunk#=Char.toText(c);
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
