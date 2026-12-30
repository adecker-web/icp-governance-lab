import P "../src/Policy";
import List "mo:core/List";
import Text "mo:core/Text";
import Char "mo:core/Char";
import Nat8 "mo:core/Nat8";
module {
  public type Evidence={card:Nat;refs:[Nat64]};
  func hex(s:Text,n:Nat):Bool{
    if(s.size()!=n)return false;
    for(c in s.chars())if(not((c >= '0' and c <= '9') or (c >= 'a' and c <= 'f')))return false;
    true
  };
  func mismatch(c:P.Case):Bool{
    if(c.truncated or not hex(c.digest,64))return false;
    var take=false;var flag="";
    for(t in Text.tokens(c.summary,#predicate(Char.isWhitespace))){
      if(take){
        if(not hex(t,64))return false;
        flag:=t;take:=false
      } else if(t=="--ii-hash" or t=="--iife-hash"){
        if(flag!="")return false;take:=true
      }
    };
    not take and flag!="" and flag!=c.digest
  };
  public func assess(c:P.Case,history:[P.Reference]):Evidence{
    let ids=List.empty<Nat64>();
    func result(card:Nat):Evidence{{card;refs=List.toArray(ids)}};
    if(c.action==P.rollout){
      if(c.truncated or c.target.size() < 10 or not hex(c.version,40))return result(11);
      let title="Update subnet "#P.cut(c.target,5)#" to replica version "#P.cut(c.version,7);
      if(c.title!=title){
        if(c.title.size()==title.size() and Text.startsWith(c.title,#text "Update subnet ") and
          Text.contains(c.title,#text " to replica version "))return result(2);
        return result(11)
      };
      let exact="Update subnet "#c.target#" to replica version ["#c.version#"](https://dashboard.internetcomputer.org/release/"#c.version#")";
      if(Text.trim(c.summary,#predicate(Char.isWhitespace))!=exact)return result(11);
      var elected=false;
      let peers=List.empty<Text>();
      for(r in history.values()){
        if(r.id < c.id and r.version==c.version and r.at > 0 and r.at < c.filed){
          if(r.failed){List.add(ids,r.id);return result(3)};
          if(r.kind==P.election and not elected){elected:=true;List.add(ids,r.id)};
          if(r.kind==P.rollout and r.target!="" and r.target!=c.target and c.filed-r.at>=7200 and
             List.size(peers) < 3 and not List.any<Text>(peers,func(t){t==r.target})){
            List.add(peers,r.target);List.add(ids,r.id)
          }
        }
      };
      return result(if(elected and List.size(peers)>=3)0 else 1)
    };
    if(c.action=="Install Code")return result(if(mismatch(c))4 else 5);
    let body=Text.toLower(c.title#" "#c.action#" "#P.cut(c.summary,500));
    func has(q:Text):Bool{Text.contains(body,#text(q))};
    if(c.action=="Motion"){
      if(has("stak") or has("voting") or has("neurons") or has("dissolve") or has("maturity"))return result(6);
      if(has("issuance") or has("funding") or has("grants") or has("reward") or has("inflation"))return result(7);
      if(has("node provider") or has("topology") or has("data center"))return result(8);
      return result(12)
    };
    if(Text.startsWith(c.action,#text "Deploy ") or c.action==P.election or c.action=="Update Standard Engine Replica Version")return result(9);
    if(has("node operator") or has("node provider") or has("data center") or has("subnet"))return result(8);
    if(has("treasury") or has("reward"))return result(7);
    result(10)
  };
  public func gate(card:Nat,risk:Nat8,check:Nat8,stance:Nat8,margin:Nat8):Text{
    if(margin < 20)return "Abstain";
    if(stance==0 and card==0 and risk==0 and check==0)return "Support";
    if(stance==1 and ((card==2 and risk==0) or (card==4 and risk==1)) and check==5)return "Reject";
    "Abstain"
  }
}
