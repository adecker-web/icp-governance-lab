import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Nat8 "mo:core/Nat8";
import Char "mo:core/Char";
import Array "mo:core/Array";
import Blob "mo:core/Blob";
import P "../src/Policy";
import J "../rapid/Journal";
import R "../rapid/Rules";
import L "Manifest";

module {
  public type Limit={digest:Blob;caps:[Nat];at:Nat64};
  public let absent:Limit={digest="";caps=[];at=0};
  public type Release={version:Text;id:Nat64;parent:Text;line:Text;rank:Nat;at:Nat64};
  public type Input={id:Nat64;filed:Nat64;deadline:Nat64;issued:Nat64;reverse:Nat;requested:R.Pair};
  public type Row=Input and {example:Bool;seen:Nat64;election:Nat64;ref:Nat64;line:Text;passed:Nat;failed:Nat;
    previous:Limit;candidate:Limit;prompt:Text;context:Text;rules:Nat;chance:Nat;score:J.Score;receipt:Blob;reason:Text};
  public type Notice={id:Nat64;at:Nat64;version:Text;kind:Text};
  public type Page={opened:Nat64;finish:Nat64;clock:Nat64;lastScan:Nat64;scans:Nat;gaps:Nat;missed:Nat;
    count:Nat;waiting:Nat;unstamped:Nat;failedJobs:Nat;backlog:Bool;active:Nat64;model:Text;fit:Text;source:Text;
    issues:[Text];items:[Row];notices:[Notice];lastFeed:Nat64;lastNetwork:Nat64;lastSource:Nat64;
    monitored:Nat;releases:Nat;sources:Nat;probe:Limit;probeVersion:Text;feedIssue:Text;sourceIssue:Text};
  let names=["MAX_GLOBALS","MAX_FUNCTIONS","MAX_CUSTOM_SECTIONS","MAX_NUMBER_EXPORTED_FUNCTIONS","MAX_NUMBER_EXPORTS","MAX_SUM_EXPORTED_FUNCTION_NAME_LENGTHS"];
  let labels=["globals","functions","custom sections","exported functions","total exports","export name bytes"];
  let profiles=[1000,50000,16,1000,2048,20000];
  let n=Nat64.toText;let t=Nat.toText;let u=Nat8.toText;
  public func parse(s:Text):[Nat]{
    let a=Array.tabulate<Nat>(6,func(i){
      let parts=Text.split(s,#text("const "#names[i]#": usize = "));
      ignore parts.next();
      switch(parts.next()){
        case null 0;case(?v){
          let sub=Text.split(P.cut(v,32),#char ';');
          let raw=switch(sub.next()){case null return 0;case(?x)x};
          if(sub.next()==null or raw.size() > 14)return 0;
          switch(Nat.fromText(Text.replace(raw,#char '_',""))){case(?m)m;case null 0}
        }
      }
    });
    if(a[1]==0 or a[3]==0 or a[5]==0) [] else a
  };
  public func hit(a:[Nat],b:[Nat]):Text{
    if(a.size()!=6 or b.size()!=6)return "unknown";
    for(i in profiles.keys())if(b[i] > 0 and b[i] < profiles[i] and (a[i]>=profiles[i] or (i==4 and a[i]==0)))
      return labels[i]#" capped at "#t(b[i]);
    "no new conflict"
  };
  public func any(s:Text,words:[Text]):Bool{
    for(w in words.values())if(Text.contains(s,#text w))return true;
    false
  };
  func rank(line:Text):Nat{
    let s=Text.toLower(line);
    if(any(s,["revert "]))4
    else if(any(s,["limit ","restrict ","disallow","incompatible","breaking change","reject ","enforce "]))3
    else if(any(s,["validat","disable","deprecat","enable ","migration","wasm","remove "]))2
    else if(any(s,["execution","core protocol"]))1 else 0
  };
  public func release(id:Nat64,version:Text,at:Nat64,summary:Text):Release{
    var parent="";var best="Routine release changes";var level=0;
    for(line in Text.split(P.cut(summary,26000),#char '\n')){
      if(Text.contains(line,#text "based on changes since ")){
        let it=Text.split(line,#text "internetcomputer.org/release/");ignore it.next();
        switch(it.next()){case(?v){let h=P.cut(v,40);if(R.sha(h))parent:=h};case null{}}
      };
      if(Text.startsWith(line,#text "* [")){
        let it=Text.split(line,#text ") ");ignore it.next();
        switch(it.next()){
          case(?v)switch(Text.split(v,#text " ([").next()){
            case(?x){let z=Text.trim(P.cut(x,138),#predicate(Char.isWhitespace));
              let r=rank(z);if(r > level){best:=z;level:=r}};
            case null{}
          };case null{}
        }
      }
    };{id;version;at;parent;line=best;rank=level}
  };
  public func create(r:Input,example:Bool,seen:Nat64,election:Nat64,ref:Nat64,line:Text,passed:Nat,failed:Nat,previous:Limit,candidate:Limit,stop:Text):Row{
    let flag=hit(previous.caps,candidate.caps);
    let reason=if(stop!="")stop else if(election==0)"Missing release notes" else if(flag=="unknown")"Source unavailable" else "";
    let prompt="Change: "#line#". Compatibility: "#flag#".";
    let context="Rollout "#t(r.requested.bp)#" bp. Earlier subnet actions: "#t(passed)#" executed, "#t(failed)#" failed.";
    let rules=if(reason!="")0 else Nat.min(9999,r.reverse+(if(flag!="no new conflict")400 else 0)+(if(failed > 0)125 else 0));
    {r with example;seen;election;ref;line;passed;failed;previous;candidate;prompt;context;reason;rules;chance=0;score=J.pending;receipt=""}
  };
  public func finish(x:Row,s:J.Score):Row{
    let chance=if(x.rules==0)0 else if(s.stance==1 and s.margin>=20)Nat.min(9999,x.rules+250)
      else if(s.stance==0 and s.risk==0 and s.check==0 and s.margin>=20 and x.rules==x.reverse and x.passed>=3 and x.rules > 20)Nat.sub(x.rules,20)
      else x.rules;
    {x with score=s;chance}
  };
  func field(x:Text):Text{t(x.size())#":"#x};
  func limit(x:Limit):Text{n(x.at)#":"#Text.join(Array.map<Nat,Text>(x.caps,t).values(),",")#":"#
    Text.join(Array.map<Nat8,Text>(Blob.toArray(x.digest),u).values(),",")};
  public func statement(x:Row,model:Text):Text{
    let s=x.score;
    let fields=[L.fit,model,L.source,if(x.example)"example"else "trial",n(x.id),n(x.filed),n(x.issued),n(x.deadline),n(x.seen),
      x.requested.old,x.requested.next,t(x.requested.bp),t(x.reverse),n(x.election),n(x.ref),x.line,t(x.passed),t(x.failed),
      limit(x.previous),limit(x.candidate),x.prompt,x.context,t(x.rules),t(x.chance),n(s.at),u(s.risk),u(s.check),u(s.stance),
      u(s.margin),u(s.tokens),u(s.steps),n(s.instructions)];
    "ssgi11.1|"#Text.join(Array.map<Text,Text>(fields,field).values(),"")
  }
}
