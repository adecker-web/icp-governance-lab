// Narrow arithmetic verifier for the 14-node rack renewal format. Independently
// recompute each row, then totals. Missing or unrelated tables are inconclusive.
import Array "mo:core/Array";
import Char "mo:core/Char";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
module {
  public type Audit={providers:Nat; racks:Nat; mainnet:Nat; optional:Nat; consistent:Bool};
  func trim(s:Text):Text{Text.trim(s,#predicate(Char.isWhitespace))};
  func plain(s:Text):Text{
    let x=trim(s);
    switch(Text.stripStart(x,#text "**")){
      case (?rest){switch(Text.stripEnd(rest,#text "**")){case (?value)value;case null ""}};
      case null x
    }
  };
  func count(s:Text):?Nat{
    if(s.size()==0 or s.size() > 8)return null;
    for(c in s.chars()) if(c < '0' or c > '9')return null;
    Nat.fromText(s)
  };
  // Accept only unsigned counts and an explicit "nodes (racks)" pair.
  // Unsupported or ambiguous formats supply no evidence for either side.
  public func audit(s:Text):?Audit{
    var providers=0;var racks=0;var mainnet=0;var optional=0;var ok=true;
    var started=false;var matched=false;var seen:[Text]=[];
    for(raw in Text.split(s,#char '\n')){
      let line=trim(raw);
      if(Text.startsWith(line,#text "|")){
        if(matched)return null;
        let parts=Iter.toArray(Text.split(line,#char '|'));
        if(parts.size()!=8 or parts[7]!="")return null;
        let name=plain(parts[1]);
        let id=Text.trim(trim(parts[2]),#char '`');
        if(not started){
          if(name!="Node provider" or trim(parts[4])!="Nodes (racks of 14)" or
             trim(parts[5])!="Rewarded for the mainnet")return null;
          started:=true
        } else if(name=="---"){
          if(providers!=0)return null;
          for(i in [2,3,4,5,6].values())if(trim(parts[i])!="---")return null
        } else {
          let pair=Iter.toArray(Text.split(plain(parts[4]),#text " ("));
          if(pair.size()!=2)return null;
          let ?rawRacks=Text.stripEnd(pair[1],#char ')') else return null;
          let ?n=count(pair[0]) else return null;
          let ?r=count(rawRacks) else return null;
          let ?m=count(plain(parts[5])) else return null;
          let ?o=count(plain(parts[6])) else return null;
          if(r==0 or n!=14*r or m!=12*r or o!=2*r)ok:=false;
          if(name=="Total"){
            if(id!="" or trim(parts[3])!="")return null;
            if(racks!=r or mainnet!=m or optional!=o)ok:=false;
            matched:=true
          } else {
            if(name=="" or id=="" or trim(parts[3])=="")return null;
            if(Array.any<Text>(seen,func(p){p==id}))return null;
            seen:=Array.concat(seen,[id]);
            racks+=r;mainnet+=m;optional+=o;providers+=1
          }
        }
      } else if(started and not matched)return null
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
