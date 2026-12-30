// Narrow arithmetic verifier for the 14-node rack renewal format. Independently
// recompute each row, then totals. Missing or unrelated tables are inconclusive.
import Char "mo:core/Char";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
module {
  public type Audit={providers:Nat; racks:Nat; mainnet:Nat; optional:Nat; consistent:Bool};
  func nums(raw:Text):[Nat]{
    let values=Text.tokens(raw,#predicate(func(c:Char):Bool{not Char.isDigit(c)}));
    Iter.toArray(Iter.filterMap<Text,Nat>(values,func(t){if(t.size()<=8)Nat.fromText(t) else null}))
  };
  public func audit(s:Text):?Audit{
    if(not Text.contains(s,#text "Rewarded for the mainnet") or not Text.contains(s,#text "Nodes (racks of 14)"))return null;
    var providers=0;var racks=0;var mainnet=0;var optional=0;var ok=true;var matched=false;
    for(line in Text.split(s,#char '\n')){
      if(Text.startsWith(line,#text "|")){
        let parts=Iter.toArray(Text.split(line,#char '|'));
        if(parts.size()==8){
          let nr=nums(parts[4]);let m=nums(parts[5]);let o=nums(parts[6]);
          if(nr.size()==2 and m.size()==1 and o.size()==1){
            if(nr[1]==0 or nr[0]!=14*nr[1] or m[0]!=12*nr[1] or o[0]!=2*nr[1])ok:=false;
            if(Text.contains(parts[1],#text "Total")){
              if(matched or racks!=nr[1] or mainnet!=m[0] or optional!=o[0])ok:=false;
              matched:=true
            } else {
              if(matched)ok:=false;
              racks+=nr[1];mainnet+=m[0];optional+=o[0];providers+=1
            }
          } else if(not Text.contains(parts[1],#text "Node provider") and not Text.contains(parts[1],#text "---")) return null
        }
      }
    };
    if(not matched or providers==0)return null;
    ?{providers;racks;mainnet;optional;consistent=ok}
  };
  public func question(s:Text):Text{
    let body=Text.toLower(s);
    func has(t:Text):Bool{Text.contains(body,#text t)};
    if(has("staking") or has("voting reward") or has("maturity") or has("voting power")){
      "Compare issuance and participation against a baseline. Test capture resistance, replacement of decision makers, recovery and treatment of earned maturity."
    } else if(has("node provider") or has("topology") or has("subnet")){
      "Require a dated node placement plan, common-control analysis, cost comparison and an outage test covering the largest provider."
    } else if(has("wind down") or has("wind-down") or has("deprecat")){
      "Reconcile users and obligations, test migration and redemption, and demonstrate a recovery path before shutdown."
    } else if(has("treasury") or has("grant") or has("funding")){
      "Verify the beneficiary, budget ceiling, conflicts, milestones and a way to stop further payments."
    } else "Specify the objective, baseline cost, affected groups, implementation owner and a reversible way to measure the result."
  }
}
