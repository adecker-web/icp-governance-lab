import Array "mo:core/Array";
import Debug "mo:core/Debug";
import Char "mo:core/Char";
import P "../adaptive81/Plan";
import D "../build/84/Data";
import M "../causal84/Forecast";
import E "../causal84/Effect";
import L "../replan83/Live";
let locked=M.fit(D.features,D.training);let mature=M.fit(D.features,D.mature);
let model=Array.concat<P.Packet>(locked,mature);
for(i in D.requests.keys())assert M.review(mature,D.requests[i])==D.expected[i];
for(i in D.paths.keys())assert E.replay(D.paths[i])==D.results[i];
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
