import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Nat64 "mo:core/Nat64";
import Text "mo:core/Text";
import Char "mo:core/Char";
import Array "mo:core/Array";
import Blob "mo:core/Blob";

module {
  public let finish:Nat64=1806388800;
  public let settle:Nat64=1806993600;
  public type Facts={line:Text;start:Nat;target:Nat;passed:Nat;failed:Nat;before:[Nat];after:[Nat];tests:[Nat]};
  public type Entry={kind:Nat;seq:Nat;opened:Nat64;at:Nat64;linked:Nat64;parent:Blob;receipt:Blob;
    id:Nat64;election:Nat64;filed:Nat64;deadline:Nat64;seen:Nat64;registry:Nat64;readAt:Nat64;
    old:Text;next:Text;sourceA:Blob;sourceB:Blob;input:Facts;output:[Nat];steps:Nat;instructions:Nat64;call:Text};
  public type Page={count:Nat;clock:Nat64;opened:Nat64;finish:Nat64;settle:Nat64;active:Nat64;lastScan:Nat64;
    scans:Nat;gaps:Nat;failedJobs:Nat;skipped:Nat;late:Nat;pending:Nat;lastCheck:Nat64;issues:[Text];
    model:Text;fit:Text;sources:[Text];items:[Entry]};
  public let empty:Entry={kind=0;seq=0;opened=0;at=0;linked=0;parent="";receipt="";id=0;election=0;filed=0;
    deadline=0;seen=0;registry=0;readAt=0;old="";next="";sourceA="";sourceB="";
    input={line="";start=0;target=0;passed=0;failed=0;before=[];after=[];tests=[]};output=[];steps=0;instructions=0;call=""};

  public func limits(a:[Nat]):Bool{
    a.size()==6 and a[1] > 0 and a[3] > 0 and a[5] > 0 and Array.all<Nat>(a,func(n){n<=4294967295})
  };
  public func valid(x:Facts):Bool{
    if(x.line.size()==0 or x.line.size() > 138 or x.start>=x.target or x.target > 10000 or
       x.passed > 100000 or x.failed > 100000 or not limits(x.before) or not limits(x.after) or
       x.tests.size()!=5 or not Array.all<Nat>(x.tests,func(n){n<=2}))return false;
    for(c in x.line.chars())if(Char.toNat32(c) < 32)return false;
    Text.trim(x.line,#predicate(Char.isWhitespace))!=""
  };
  func tighter(x:Facts):Bool{
    for(k in x.after.keys())if(x.after[k] > 0 and (x.after[k] < x.before[k] or (k==4 and x.before[k]==0)))return true;
    false
  };
  public func context(x:Facts):Text{
    let run=if(Array.any<Nat>(x.tests,func(i){i==1}))"different" else if(Array.any<Nat>(x.tests,func(i){i==2}))"missing" else "matched";
    let t=Nat.toText;
    "Fleet "#t(x.start)#" to "#t(x.target)#" bp. Subnet runs "#t(x.passed)#" ok, "#t(x.failed)#" failed. Limits "#
       (if(tighter(x))"tighter" else "unchanged")#". Tests "#run#"."
  };
  public func verdict(x:Facts,out:[Nat]):?Text{
    if(not valid(x) or out.size()!=7 or out[0]>=6 or out[1]>=6 or out[2]>=3 or out[3] > 255 or
       out[4] > 255 or out[5] > 255 or out[6]==0 or out[6] > 224)return null;
    let note=Text.toLower(x.line);
    // Disclosure in DESIGN.md. This additional hold was introduced after the first evaluation.
    for(phrase in ["unresolved regression","outstanding regression","unfixed regression","known regression",
        "regression remains","regression still open"].values())if(Text.contains(note,#text phrase))return ?"Hold";
    if(tighter(x) or x.failed > 0 or Array.any<Nat>(x.tests,func(i){i==1}))return ?"Hold";
    if(Array.any<Nat>(x.tests,func(i){i==2}))return ?"Defer";
    ?(["Proceed","Hold","Defer"][out[2]])
  };
  // The first, second and fourth unseen examples exercise all three paths.
  public func sample(k:Nat):Facts{
    let caps=[1000,50000,16,1000,0,20000];
    {line="Group metrics by subnet";start=k*2000;target=k*2000+2000;passed=3+3*k;failed=0;before=caps;
     after=if(k==2) [1000,50000,16,1000,1500,20000] else caps;tests=if(k==4) [2,0,0,0,0] else [0,0,0,0,0]}
  };
  func bytes(v:Blob):Text{Text.join(Array.map<Nat8,Text>(Blob.toArray(v),Nat8.toText).values(),",")};
  func nums(v:[Nat]):Text{Text.join(Array.map<Nat,Text>(v,Nat.toText).values(),",")};
  public func statement(fit:Text,x:Entry):Text{
    let i=x.input;let t=Nat.toText;let n=Nat64.toText;
    // Only the final field contains uncontrolled text.
    Text.join(["ssgi21.1",fit,t(x.kind),t(x.seq),n(x.opened),n(x.at),n(x.linked),bytes(x.parent),n(x.id),n(x.election),
      n(x.filed),n(x.deadline),n(x.seen),n(x.registry),n(x.readAt),x.old,x.next,bytes(x.sourceA),bytes(x.sourceB),
      t(i.start),t(i.target),t(i.passed),t(i.failed),nums(i.before),nums(i.after),nums(i.tests),
      nums(x.output),t(x.steps),n(x.instructions),x.call,i.line].values(),"|")
  }
}
