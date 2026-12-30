import Nat64 "mo:core/Nat64";
import Nat8 "mo:core/Nat8";
import Int "mo:core/Int";
import Float "mo:core/Float";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Blob "mo:core/Blob";
module {
  public let engine="Update Standard Engine Replica Version";
  public type Pair={old:Text;next:Text;bp:Nat};
  public type State={pair:Pair;version:Nat64;changed:Nat64;read:Nat64};
  public let blank:Pair={old="";next="";bp=10001};
  public let empty:State={pair=blank;version=0;changed=0;read=0};
  public type Update={old_replica_version_id:?Text;new_replica_version_id:?Text;deployment_progress:?Float};
  public func sha(s:Text):Bool{
    if(s.size()!=40)return false;
    for(c in s.chars())if(not ((c >= 'a' and c <= 'f') or (c >= '0' and c <= '9')))return false;
    true
  };
  // Quantize only the display. Never round a split onto a boundary.
  public func progress(p:Float):Nat{
    if(not(p>=0 and p<=1))return 10001;
    if(p==0)return 0;if(p==1)return 10000;
    let n=Int.abs(Float.toInt(p*10000+0.5));if(n==0)1 else if(n>=10000)9999 else n
  };
  public func parse(u:Update):Pair{
    switch(u.old_replica_version_id,u.new_replica_version_id,u.deployment_progress){
      case(?old,?next,?p)if(sha(old) and sha(next)){ {old;next;bp=progress(p)} }else blank;
      case _ blank
    }
  };
  public func valid(p:Pair):Bool{sha(p.old) and sha(p.next) and p.bp<=10000};
  public func unique(p:Pair):Text{if(p.bp==0)p.old else if(p.bp==10000)p.next else ""};
  public func simulate(a:Pair,b:Pair):Text{
    if(not valid(a) or a.old==a.next or not valid(b))return "Unknown";
    if(b.old==b.next)return "Identical releases";
    if(a.old==b.old and a.next==b.next)return "Compatible";
    if(unique(a)=="")return "Split changed";
    if(b.old!=unique(a))return "Start mismatch";
    "Compatible"
  };
  public func packet(a:Pair,b:Pair):Text{
    if(not valid(a) or a.old==a.next or not valid(b))return "Engine deployment. Registry state, release pair or concurrency could not be verified.";
    let state=if(a.bp==0)"A" else if(a.bp==10000)"B" else "split";
    func code(s:Text):Text{if(s==a.old)"A" else if(s==a.next)"B" else if(s==b.old)"C" else "D"};
    "Engine deployment. Registry pair A to B. Current fleet "#state#". Requested pair "#code(b.old)#" to "#code(b.next)#". Verify the transition."
  };
  // Decode only the small, inline RegistryGetValueResponse and its standard engine record.
  // Unsupported, partial, oversized or chunked records have no usable state.
  class Cursor(b:Blob){
    public var i=0;
    public var ok=true;
    public func done():Bool{not ok or i>=b.size()};
    func byte():Nat{if(done()){ok:=false;return 0};i+=1;Nat8.toNat(b[i-1])};
    public func uint():Nat{
      var m=1;var v=0;
      while(ok and m<=2**63){let x=byte();v+=x%128*m;if(x < 128 and v < 2**64)return v;m*=128};
      ok:=false;0
    };
    public func bytes():Blob{
      let n=uint();if(not ok or n > 512 or i+n > b.size()){ok:=false;return ""};
      let start=i;i+=n;Blob.fromArray(Array.tabulate<Nat8>(n,func(j){b[start+j]}))
    };
    public func str():Text{switch(Text.decodeUtf8(bytes())){case(?s)s;case null {ok:=false;""}}};
    public func pct():Nat{
      var bits=0;var k=0;
      while(k < 8){bits+=byte()*2**(8*k);k+=1};
      if(bits==0 or bits==2**63)return 0;
      if(bits==1023*2**52)return 10000;
      if(bits > 1023*2**52)return 10001;
      let e=bits/(2**52);
      if(e < 1008)return 1;
      let den=2**(1075-e);
      let n=((2**52+bits%(2**52))*10000+den/2)/den;
      if(n==0)1 else if(n>=10000)9999 else n
    }
  };
  public func decode(b:Blob,read:Nat64):State{
    if(b.size() > 1024)return empty;
    let f=Cursor(b);var v:Blob="";var version:Nat64=0;var changed:Nat64=0;var got=false;
    while(not f.done())switch(f.uint()){
      case 16 {if(version!=0)return empty;version:=Nat64.fromNat(f.uint())};
      case 26 {if(got)return empty;got:=true;v:=f.bytes()};
      case 40 {if(changed!=0)return empty;changed:=Nat64.fromNat(f.uint()/1_000_000_000)};
      case _ return empty
    };
    if(not f.ok or not got or version==0 or changed > read)return empty;
    let g=Cursor(v);var old="";var next="";var bp=0;var seen=false;
    while(not g.done())switch(g.uint()){
      case 10 {if(next!="")return empty;next:=g.str()};
      case 18 {if(old!="")return empty;old:=g.str()};
      case 25 {if(seen)return empty;seen:=true;bp:=g.pct()};
      case _ return empty
    };
    let pair={old;next;bp};
    if(not g.ok or not valid(pair) or old==next)return empty;
    {pair;version;changed;read}
  }
}
