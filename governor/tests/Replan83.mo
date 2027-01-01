import Debug "mo:core/Debug";
import Char "mo:core/Char";
import P "../adaptive81/Plan";
import D "../build/83/Data";
import M "../replan83/Learn";
import Q "../replan83/Policy";
import L "../replan83/Live";
let model=M.fit(D.features,D.phases);let base=P.fit(D.base);
for(i in D.probes.keys())assert Q.advise(model,base,D.probes[i])==D.expected[i];
for(i in D.recoveries.keys())assert Q.recover(model,base,D.recoveries[i][0],D.recoveries[i][1])==D.results[i];
let fixture="prefix1,20,1,0,1,1,0,0,0,0,1|3,6,1\n1,1,9,20,500|key|names|11,11,0,0,0,0|1,2,0|0,1,2,8000|1,2,0|1,2|1|2\n";
assert L.read(fixture,"invalid",21)==null;assert L.read(fixture,"prefix",201)==null;
switch(L.read(fixture,"prefix",21)){
 case(?rows){assert rows.size()==1;assert L.fresh(rows[0],141)==null;
  switch(L.fresh(rows[0],140)){case(?x){assert x[0][2]==120};case null assert false}
 };case null assert false
};
var chunk="";
for(c in M.serialize(D.tag,model).chars()){
 if(c=='\n')chunk#="|" else chunk#=Char.toText(c);
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
