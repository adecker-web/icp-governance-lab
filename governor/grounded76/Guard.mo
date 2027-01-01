import R "../retrieval75/Rank";
import D "../build/76/Data";
import Text "mo:core/Text";
module {
 public type Evidence = (R.V,Bool,Nat,Nat,Text,Bool);
 public func gate((signals,prior,winner,position,reference,uncertain):Evidence):Nat{
  let valid=winner < D.refs.size() and position < D.refs[winner].size() and D.refs[winner][position]==reference;
  R.gate(signals,prior or uncertain or not valid)
 };
 public func serialize(m:R.Model):Text{
  switch(Text.stripStart(R.serialize(D.tag,m),#text "SSGI75 ")){
   case(?s) "SSGI76 "#s;
   case null {assert false;""}
  }
 }
}
