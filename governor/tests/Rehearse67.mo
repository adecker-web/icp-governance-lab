import R "../rehearse67/Rules";
import F "../rehearse67/Frozen";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Debug "mo:core/Debug";
assert F.rows.size()==1330;
for(line in F.opening.values()){assert R.valid(line);assert not R.valid(line#"0")};
assert not R.valid("");
assert R.assess([])==[];
assert R.recover(191,190,0,0)==[];
assert R.recover(128,190,63,0)==[];
func show(v:[Nat]){Debug.print(Text.join(Array.map<Nat,Text>(v,Nat.toText).values(),","))};
for(a in [0,1].values())for(b in [0,1].values())for(i in Array.tabulate<Nat>(37,func(n){n}).values()){
 let bits=Array.tabulate<Nat>(36,func(j){
    if(j==i)0 else if(j==11)a else if(j==28)b else 1
 });
 show(R.assess(bits))
};
for(cut in [0,1,95,128,189,190].values()){
 let diff=Nat.sub(190,cut);
 for(redo in [0,diff/2,diff].values())for(mode in [0,1,2].values())show(R.recover(cut,190,redo,mode))
};
