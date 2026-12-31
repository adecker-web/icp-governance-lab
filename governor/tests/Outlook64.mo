import F "../outlook64/Frozen";
import M "../outlook64/Model";
import Array "mo:core/Array";
import Debug "mo:core/Debug";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
let fit=M.fit();
assert fit.size()==38;
assert not M.valid([]);
assert not M.valid([1,0,0,3000,2,3,1,1,1,1,1,1]);
assert not M.valid([1,0,300,3000,2,3,1,1,1,1,1,5001]);
for (i in F.dates.keys()){
 let x=if (i==0) F.opening else fit[i*2].x;
 let results=M.run(fit,i,x);
 assert results.size()==56;
 for(k in [38,39,44,45,50,51].values()) assert results[k] < 1000000 and results[k] > 0;
 Debug.print(Text.join(Array.map<Nat,Text>(results,Nat.toText).values(),","))
};
