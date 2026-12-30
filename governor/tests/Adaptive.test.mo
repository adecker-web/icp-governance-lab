import S "../build/14/Runtime";
import Cases "../build/14/Cases";
import J "../build/14/Journal";
import Text "mo:core/Text";
import Nat8 "mo:core/Nat8";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
assert Cases.get().size()==13;
assert S.risk(180,0)==180 and S.risk(180,8)==580 and S.risk(9800,4)==9999;
for(x in Cases.get().values()){
 let b=Cases.packet(x.id);
 let raw=Iter.toArray(Text.split(b,#char ','));
 func num(i:Nat):Nat8{switch(Nat.fromText(raw[i])){case(?z)Nat8.fromNat(z);case _ 0}};
 func pick(i:Nat):J.Score{{J.pending with at=x.at;risk=num(i);check=num(i+1);stance=num(i+2)}};
 let row={S.create(x,x.at) with score=pick(5);other=pick(8)};
 let ?v=S.finish(row,b,x.at+1) else {assert false;loop{}};
 assert v.flags==0 and v.control==0 and v.packet==b;
 assert S.finish(row,b#",1",x.at+1)==null;
 assert S.finish(row,"",x.at+1)==null;
 assert S.finish({row with old=x.next},b,x.at+1)==null;
 let changed=Array.tabulate<Text>(443,func(i){
   if(i==119 or i==155 or i==191)"999999" else raw[i]
 });
 let ?ab=S.finish(row,Text.join(changed.values(),","),x.at+1) else {assert false;loop{}};
 assert ab.flags==1 and ab.control==0;
 let single=Array.tabulate<Text>(443,func(i){if(i==119)"999999" else raw[i]});
 assert S.finish(row,Text.join(single.values(),","),x.at+1)==null;
};
let (p,f)=S.describe("* [example](link) Core Protocol: Page limit global ([#1](url))","Change: Timer.","");
assert p=="Change: Core Protocol: Page limit global." and not f;
assert S.related("Workload: medium. Extra.",p)=="Workload: medium. Related: Core Protocol: Page limit global.";
let (_,fallback)=S.describe("",p,"Same execution flags.");
assert fallback;
