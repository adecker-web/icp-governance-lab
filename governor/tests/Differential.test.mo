import S "../build/13/Runtime";
import Cases "../build/13/Cases";
import J "../build/13/Journal";
import Text "mo:core/Text";
import Nat8 "mo:core/Nat8";
import Nat64 "mo:core/Nat64";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
let all=Cases.get();
assert all.size()==13;
assert S.risk(180,0)==180 and S.risk(180,8)==580 and S.risk(9800,4)==9999;
for(x in all.values()){
 let b=Cases.packet(x.id);
 let raw=Iter.toArray(Text.split(b,#char ','));
 func num(i:Nat):Nat8{switch(Nat.fromText(raw[i])){case(?z)Nat8.fromNat(z);case _ 0}};
 let row={S.create(x,x.at) with score={J.pending with at=x.at;risk=num(5);check=num(6);stance=num(7)}};
 let ?v=S.finish(row,b,x.at+1) else {assert false;loop{}};
 assert v.flags==0 and v.control==0 and v.packet==b;
 assert S.finish(row,b#",1",x.at+1)==null;
 assert S.finish(row,"",x.at+1)==null;
 assert S.finish({row with old=x.next},b,x.at+1)==null;
 let changed=Array.tabulate<Text>(152,func(i){
   if(i>=44 and i < 80 and (i-44)%12==1 or i>=116 and (i-116)%12==1)"0" else raw[i]
 });
 let ?ab=S.finish(row,Text.join(changed.values(),","),x.at+1) else {assert false;loop{}};
 if(num(5)==0)assert ab.flags==1;
 if(Nat64.toNat(x.id)%3==0)assert ab.control==1;
};
let (p,_)=S.describe("* [example](link) Core Protocol: Page limit global ([#1](url))","000000","100000");
assert p=="Change: Core Protocol: Page limit global.";
