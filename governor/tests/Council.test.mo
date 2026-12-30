import S "../build/16/Runtime";
import Cases "../build/16/Cases";
import U "../build/16/Pact";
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
 func rank(i:Nat):[Nat8]{
   Array.tabulate<Nat8>(12,func(j){Nat8.fromNat((Nat8.toNat(num(i+j/6))+j)%6)})
 };
 let word=rank(6);let gram=rank(8);
 let plans:U.Plans={word;gram;proposed=x.at;at=x.at;byWord=U.review(word,gram);byGram=U.review(gram,word)};
 let row={S.create(x,x.at) with plans};
 assert S.finish({row with plans={plans with byWord=[]}},b,x.at+1)==null;
 let ?v=S.finish(row,b,x.at+1) else {assert false;loop{}};
 assert v.item.flags==0 and v.item.control==0 and v.item.packet==b;
 assert S.finish(row,b#",1",x.at+1)==null;
 assert S.finish(row,"",x.at+1)==null;
 assert S.finish(row,b,x.at-1)==null;
 let wrong=Array.tabulate<Text>(443,func(i){if(i==5)"15" else raw[i]});
 assert S.finish(row,Text.join(wrong.values(),","),x.at+1)==null;
 assert S.finish({row with old=x.next},b,x.at+1)==null;
 let changed=Array.tabulate<Text>(443,func(i){
   if(i==119 or i==155 or i==191)"999999" else raw[i]
 });
 let ?ab=S.finish(row,Text.join(changed.values(),","),x.at+1) else {assert false;loop{}};
 assert ab.item.flags==1 and ab.item.control==0;
 let single=Array.tabulate<Text>(443,func(i){if(i==119)"999999" else raw[i]});
 assert S.finish(row,Text.join(single.values(),","),x.at+1)==null;
};
let (p,f)=S.describe("* [example](link) Core Protocol: Page limit global ([#1](url))","Change: Timer.","");
assert p=="Change: Core Protocol: Page limit global." and not f;
assert S.related("Workload: medium. Extra.",p)=="Workload: medium. Related: Core Protocol: Page limit global.";
let (_,fallback)=S.describe("",p,"Same execution flags.");
assert fallback;

let same:[Nat8]=[0,1,2,3,4,5,0,1,2,3,4,5];
let note=U.review(same,same);
assert note==[1,1,1];
assert U.code({U.empty with word=same;gram=same;byWord=note;byGram=note},"Workload: large.")==[16,0,0,1,0,2];
assert U.review(same,[0,0,0,0,0,0,0,0,0,0,0,0])==[];
