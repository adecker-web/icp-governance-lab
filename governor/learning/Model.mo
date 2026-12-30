import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Nat8 "mo:core/Nat8";
import Blob "mo:core/Blob";
import Text "mo:core/Text";
module {
  public let finish:Nat64=1_806_388_800;
  public let week:Nat64=604800;
  public let settle:Nat64=1_806_993_600;
  public type Pair={old:Text;next:Text;bp:Nat};
  public type Signal={id:Nat64;pair:Pair;at:Nat64;seen:Nat64;failure:Bool};
  public type Coverage={through:Nat64;clock:Nat64;loss:Nat64;backlog:Bool;uncertain:[Nat64];alerts:[Signal]};
  public type Label={id:Nat64;version:Text;band:Nat;at:Nat64;reversed:Bool};
  public type Result={band:Nat;freeze:Nat64;used:[Nat64];hits:Nat;chance:Nat};
  public type Input={id:Nat64;election:Nat64;filed:Nat64;deadline:Nat64;pair:Pair;prior:Nat;base:Nat};
  public type Truth={decision:Nat64;executed:Nat64;through:Nat64;incident:Nat64};
  public type Entry=Input and Result and Truth and {
    seq:Nat;kind:Nat;opened:Nat64;at:Nat64;linked:Nat64;parent:Blob;receipt:Blob
  };
  public type Page={opened:Nat64;finish:Nat64;settle:Nat64;clock:Nat64;lastScan:Nat64;scans:Nat;lastCheck:Nat64;
    sources:[Text];fit:Text;gaps:Nat;failedJobs:Nat;pending:Nat;count:Nat;releases:Nat;items:[Entry];issues:[Text]};
  public let empty:Entry={seq=0;kind=0;opened=0;at=0;linked=0;parent="";receipt="";id=0;election=0;filed=0;deadline=0;
    pair={old="";next="";bp=0};prior=0;base=0;band=0;freeze=0;used=[];hits=0;chance=0;decision=0;executed=0;through=0;incident=0};
  public func valid(f:Nat,j:Nat):Bool{
    f > 0 and f < 10000 and (j==f or j==Nat.min(9999,f+400))
  };
  public func adjust(base:Nat,band:Nat,n:Nat,hits:Nat):Nat{
    if(base==0 or base>=10000 or band > 2 or hits > n or n > 512)return 0;
    let point=(2*(20*base+10000*hits)+20+n)/(2*(20+n));
    let floor=Nat.max(if(band==2)400 else 1,Nat.sub(Nat.max(base,100),100));
    Nat.min(Nat.min(base+100,9999),Nat.max(point,floor))
  };
  public func predict(f:Nat,j:Nat,version:Text,freeze:Nat64,labels:[Label]):Result{
    let band=if(j > f)2 else if(j>=400)1 else 0;
    var used:[Nat64]=[];var hits=0;
    for(z in labels.values()){
      if(z.at < freeze and z.version!=version and z.band==band){
        used:=Array.concat(used,[z.id]);
        if(z.reversed)hits+=1
      }
    };
    {freeze;band;used;hits;chance=adjust(j,band,used.size(),hits)}
  };
  public func mature(id:Nat64,p:Pair,executed:Nat64,c:Coverage):?Nat64{
    if(executed==0 or executed>=settle)return null;
    let end=executed+week;
    if(end>=settle or c.through < end or c.clock < end or c.backlog or
       (c.loss!=0 and c.loss<=end))return null;
    for(u in c.uncertain.values())if(u > id)return null;
    var first:Nat64=0;var t:Nat64=0;var seen=false;
    for(x in c.alerts.values()){
      if(x.id==id and not x.failure and x.at==executed and x.pair==p and x.seen<=c.clock)seen:=true;
      if(not x.failure and x.at > executed and x.at<=end and x.pair.old==p.old and x.pair.next==p.next and x.pair.bp < p.bp){
        if(x.seen > c.clock or x.seen < x.at)return null;
        if(t==0 or x.at < t){first:=x.id;t:=x.at}
      }
    };
    if(seen)?first else null
  };
  func list(xs:[Nat64]):Text{Text.join(Array.map<Nat64,Text>(xs,Nat64.toText).values(),",")};
  public func statement(fit:Text,x:Entry):Text{
    let n=Nat.toText;let t=Nat64.toText;
    let parent=Text.join(Array.map<Nat8,Text>(Blob.toArray(x.parent),Nat8.toText).values(),",");
    Text.join([ "ssgi17.1",fit,n(x.seq),n(x.kind),t(x.opened),t(x.at),t(x.linked),parent,t(x.id),t(x.election),
      t(x.filed),t(x.deadline),x.pair.old,x.pair.next,n(x.pair.bp),n(x.prior),n(x.base),n(x.band),t(x.freeze),
      list(x.used),n(x.hits),n(x.chance),t(x.decision),t(x.executed),t(x.through),t(x.incident)].values(),"|")
  }
}
