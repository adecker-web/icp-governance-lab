import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Nat8 "mo:core/Nat8";
import Char "mo:core/Char";
import Text "mo:core/Text";
import P "../src/Policy";
import J "../rapid/Journal";
import R "../rapid/Rules";
import M "Bindings";
module {
  public type Input={id:Nat64;at:Nat64;old:Text;next:Text;prompt:Text;context:Text;example:Bool};
  public type Row=Input and {seen:Nat64;score:J.Score;packet:Text;recorded:Nat64;flags:Nat;control:Nat;receipt:Blob};
  public type Page={opened:Nat64;finish:Nat64;clock:Nat64;lastScan:Nat64;scans:Nat;gaps:Nat;missed:Nat;count:Nat;
    waiting:Nat;unstamped:Nat;failedJobs:Nat;active:Nat64;model:Text;fit:Text;source:Text;issues:[Text];items:[Row]};
  public type Stage={id:Nat64;example:Bool;filed:Nat64;requested:R.Pair;chance:Nat;receipt:Blob};
  public func create(x:Input,seen:Nat64):Row{
    {x with seen;score=J.pending;packet="";recorded=0;flags=0;control=0;receipt=""}
  };
  func has(s:Text,ws:[Text]):Bool{for(w in ws.values())if(Text.contains(s,#text w))return true;false};
  public func signature(s:Text):Text{
    var bits="";
    for(k in ["wasm_memory_accessed_page_limit","MAX_GLOBALS","MAX_NUMBER_EXPORTS","MAX_WASM64_MEMORY_IN_BYTES","stable_memory_dirty_page_limit","max_wasm_stack_size"].values()){
      bits#=if(Text.contains(s,#text k))"1" else "0"
    };bits
  };
  public func describe(summary:Text,a:Text,b:Text):(Text,Text){
    var best="Routine release changes";var level=0;
    for(l in Text.split(P.cut(summary,26000),#char '\n'))if(Text.startsWith(l,#text "* [")){
      let it=Text.split(l,#text ") ");ignore it.next();
      switch(it.next()){
        case(?part)switch(Text.split(part,#text " ([").next()){
          case(?msg){
            let body=Text.trim(P.cut(msg,138),#predicate(Char.isWhitespace));
            let s=Text.toLower(body);
            let r=if(has(s,["page limit","stable memory","timer","heap","inter-canister","canister-to-canister","instruction","cycles","snapshot"]))4
              else if(has(s,["execution","wasm","memory","scheduler"]))3
              else if(has(s,["canister","message","query","upgrade"]))2
              else if(has(s,["core protocol"]))1 else 0;
            if(r > level){level:=r;best:=body}
          };case null{}
        };case null{}
      }
    };
    let size=if(a!=b)"large" else if(level>=3)"medium" else "small";
    ("Change: "#best#".","Workload: "#size#". "#(if(a==b)"Same execution flags." else "Review changed settings.")#" Source "#a#" to "#b#".")
  };
  func hex(s:Text):Bool{
    if(s.size()!=64)return false;
    for(c in s.chars())if(not((c>='a' and c<='f') or (c>='0' and c<='9')))return false;
    true
  };
  // Evidence is a fixed-length CSV packet. Recompute each verdict from the
  // measurements instead of accepting a label supplied by the external runner.
  func checks(v:[Nat],p:Nat,k:Nat,s:Nat):Bool{
    let t=137+s;let m=12*(s+1);
    if(k==0)v[p]==t and v[p+1]==t
    else if(k==1)v[p+2]==[1059030079,2781882743,363909039][s]
    else if(k==2)v[p+4]==0 and v[p+5]==0 and v[p+6]==1
    else if(k==3)v[p+7]==t+1
    else if(k==4)v[p+8]==m*(m+1)/2
    else v[p+10]==t*3+11 and v[p+11]==v[p+10]
  };
  func test(v:[Nat],pos:Nat,s:Nat,i:Nat,j:Nat):?Nat{
    var flags=0;
    for(k in [0,1,2,3,4,5].values()){
      var low=100_000_000_000_001;var high=0;var failed=0;
      for(offset in [0,12,24].values()){
        let p=pos+offset;let q=p+36;
        if(not checks(v,p,k,s))return null;
        if(not checks(v,q,k,s))failed+=1;
        if(k==1 or k==4){
          let a=if(k==1)3 else 9;
          if(v[p+a]==0 or v[q+a]==0)return null;
          low:=Nat.min(low,v[q+a]);high:=Nat.max(high,v[p+a])
        }
      };
      if(failed!=0 and failed!=3)return null;
      let cost=(k==1 or k==4) and low>=high+10000 and low*5 > high*6;
      if((i==k or j==k) and (failed==3 or cost))flags+=2**k
    };?flags
  };
  public func finish(x:Row,body:Text,t:Nat64):?Row{
    if(body.size() > 6000 or x.score.at==0 or t < x.score.at)return null;
    let a=Text.split(body,#char ',');
    if(a.next()!=?x.old or a.next()!=?x.next)return null;
    for(_ in [0,1].values())switch(a.next()){case(?h)if(not hex(h))return null;case null return null};
    if(a.next()!=?M.fixture)return null;
    for(z in [x.score.risk,x.score.check,x.score.stance].values())if(a.next()!=?Nat8.toText(z))return null;
    let data=Array.tabulate<Nat>(144,func(_){
      switch(a.next()){case(?s)if(s.size()<=15){switch(Nat.fromText(s)){case(?n)if(Nat.toText(n)==s)n else 100_000_000_000_001;case null 100_000_000_000_001}}else 100_000_000_000_001;case null 100_000_000_000_001}
    });
    if(a.next()!=null or Array.any<Nat>(data,func(n){n > 100_000_000_000_000}))return null;
    let i=Nat8.toNat(x.score.risk);let j=Nat8.toNat(x.score.check);let s=Nat8.toNat(x.score.stance);
    if(i>=6 or j>=6 or s>=3)return null;
    if(s==1){var z=0;while(z < 72){if(data[z]!=data[z+72])return null;z+=1}};
    let c=Nat64.toNat(x.id)%6;
    switch(test(data,0,s,i,if(i==j){(i+1)%6} else j),test(data,72,1,c,(c+3)%6)){
      case(?flags,?control)?{x with packet=body;recorded=t;flags;control};case _ null
    }
  };
  public func risk(base:Nat,flags:Nat):Nat{if(base==0)0 else Nat.min(9999,base+(if(flags==0)0 else 400))};
  func field(s:Text):Text{Nat.toText(s.size())#":"#s};
  public func statement(x:Row):Text{
    let n=Nat64.toText;let u=Nat8.toText;let s=x.score;
    let fields=[M.fit,M.model,M.source,if(x.example)"example" else "trial",n(x.id),n(x.at),x.old,x.next,
      x.prompt,x.context,n(x.seen),n(s.at),u(s.risk),u(s.check),u(s.stance),u(s.margin),u(s.tokens),u(s.steps),
      n(s.instructions),x.packet,n(x.recorded),Nat.toText(x.flags),Nat.toText(x.control)];
    "ssgi13.1|"#Text.join(Array.map<Text,Text>(fields,field).values(),"")
  };
}
