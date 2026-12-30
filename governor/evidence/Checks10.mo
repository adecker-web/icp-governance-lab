import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Text "mo:core/Text";
import Char "mo:core/Char";
import Array "mo:core/Array";
import P "../src/Policy";
import J "../rapid/Journal";
import R "../rapid/Rules";
import L "Tables";

module {
  public let boundary="Deploy GuestOS To Some API Boundary Nodes";
  public type Row=J.Row and {
    nodes:[Text];members:[Text];absent:Nat;refs:[Nat64];excerpt:Text;context:Text;
    stateRisk:Nat;combined:Nat;reverse:Nat;combinedReverse:Nat;call:Text;cost:Nat64
  };
  public type Page={opened:Nat64;finish:Nat64;close:Nat64;clock:Nat64;lastScan:Nat64;scans:Nat;gaps:Nat;missed:Nat;
    count:Nat;pending:Nat;waiting:Nat;unstamped:Nat;failedJobs:Nat;backlog:Bool;active:Nat64;screened:Nat;
    model:Text;fit:Text;issues:[Text];lastRoster:Nat64;size:Nat;items:[Row]};
  let n=Nat64.toText;let t=Nat.toText;
  public func clean(s:Text,limit:Nat):Text{P.cut(s,limit).map(func(c){if(Char.toNat32(c) < 32)' ' else c})};
  public func targets(p:P.Proposal):[Text]{
    switch(p.self_describing_action){case(?d)switch(d.value){
      case(?(#Map(fields)))for((k,v)in fields.values())if(k=="node_ids")switch(v){
        case(#Array(xs)){
          if(xs.size()==0 or xs.size() > 64)return [];
          let ids=Array.map<P.Value,Text>(xs,func(e){switch(e){case(#Text(z))z;case _ ""}});
          for(id in ids.values()){
            if(id.size() < 10 or id.size() > 64)return [];
            for(c in id.chars())if(not ((c>='a' and c<='z') or (c>='2' and c<='7') or c=='-'))return [];
            if(Array.filter<Text>(ids,func(z){z==id}).size()!=1)return []
          };return ids
        };case _{}
      };case _{}
    };case _{}};[]
  };
  public func absent(nodes:[Text],members:[Text]):Nat{
    var k=0;
    for(node in nodes.values())if(not Array.any<Text>(members,func(s){s==node}))k+=1;
    k
  };
  public func red(s:Text):Bool{s=="Removed target" or s=="Split changed" or s=="Start mismatch" or s=="Identical releases"};
  public func valid(s:Text):Bool{s=="Compatible" or s=="Listed" or red(s)};
  public func create(x:J.Row,excerpt:Text,nodes:[Text],members:[Text],missing:Nat,refs:[Nat64]):Row{
    let a=x.prior.pair;let b=x.requested;
    let same=a.old==b.old and a.next==b.next;
    func code(v:Text):Text{if(v==a.old)"A" else if(v==a.next)"B" else if(v==b.old)"C" else "D"};
    let context=if(not valid(x.signal))"Insufficient evidence."
      else if(x.engine)"Standard engine. Current A to B at "#t(a.bp)#" bp. Request "#code(b.old)#" to "#code(b.next)#" at "#t(b.bp)#" bp."
      else "API boundary deployment. Requested nodes "#t(nodes.size())#". Listed "#t(Nat.sub(nodes.size(),missing))#". Absent "#t(missing)#".";
    let ix=if(x.example)0 else 1;
    let stateRisk=if(valid(x.signal))L.failure[ix][if(red(x.signal))1 else 0] else 0;
    let up=x.engine and x.signal=="Compatible" and b.bp > (if(same)a.bp else 0) and
      (not same or (x.prior.changed > 0 and x.prior.changed < x.filed));
    let reverse=if(up)L.reversal[ix][if(not same or b.bp > a.bp+2000)1 else 0] else 0;
    let cost:Nat64=0;
    {x with excerpt;nodes;members;absent=missing;refs;context;stateRisk;reverse;combined=0;combinedReverse=0;cost;call="Abstain"}
  };
  public func revise(p:Nat,s:J.Score):Nat{
    if(p==0)return 0;
    if(s.stance==1 and s.margin>=20)Nat.min(9999,p+500)
    else if(s.stance!=0 or s.risk!=0 or s.check!=0 or s.margin < 20)Nat.min(9999,p+50)
    else p
  };
  public func finish(x:Row,s:J.Score):Row{
    let combined=revise(x.stateRisk,s);
    let combinedReverse=revise(x.reverse,s);
    let call=if(not x.example and (s.at>=x.deadline or (x.decided!=0 and s.at>=x.decided)))"Abstain"
      else if(red(x.signal))"Reject"
      else if(x.stateRisk==0 or x.stateRisk!=combined or combined>=500 or combinedReverse>=400)"Abstain"
      else if(x.signal=="Listed" or (x.signal=="Compatible" and x.reverse > 0 and
        x.prior.pair.old==x.requested.old and x.prior.pair.next==x.requested.next and
        x.requested.bp<=x.prior.pair.bp+2000 and x.requested.bp < 10000 and x.filed>=x.prior.changed+7200))"Support"
      else "Abstain";
    {x with score=s;combined;combinedReverse;call}
  };
  func field(s:Text):Text{t(s.size())#":"#s};
  public func statement(x:Row,slow:Bool,model:Text):Text{
    let v=[J.statement(x,slow,model),L.fit,if(x.engine)"1"else "0",x.action,x.excerpt,x.context,
      Text.join(x.nodes.values(),","),Text.join(x.members.values(),","),t(x.absent),
      Text.join(Array.map<Nat64,Text>(x.refs,n).values(),","),t(x.stateRisk),t(x.reverse),n(x.cost),
      if(slow)t(x.combined)else "",if(slow)t(x.combinedReverse)else "",if(slow)x.call else ""];
    "ssgi10.1|"#Text.join(Array.map<Text,Text>(v,field).values(),"")
  }
}
