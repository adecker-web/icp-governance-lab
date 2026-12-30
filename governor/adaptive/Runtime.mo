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
  public type Input={id:Nat64;at:Nat64;old:Text;next:Text;prompt:Text;context:Text;second:Text;fallback:Bool;example:Bool};
  public type Row=Input and {seen:Nat64;score:J.Score;other:J.Score;packet:Text;recorded:Nat64;flags:Nat;control:Nat;receipt:Blob};
  public type Page={opened:Nat64;finish:Nat64;clock:Nat64;lastScan:Nat64;scans:Nat;gaps:Nat;missed:Nat;count:Nat;
    waiting:Nat;unstamped:Nat;failedJobs:Nat;active:Nat64;model:Text;fit:Text;source:Text;issues:[Text];items:[Row]};

  public type Election={id:Nat64;at:Nat64;old:Text;next:Text;prompt:Text;context:Text;example:Bool;packet:Text;receipt:Blob};
  public type Forecast={id:Nat64;election:Nat64;prior:Nat;chance:Nat};
  public func create(x:Input,seen:Nat64):Row{
    {x with seen;score=J.pending;other=J.pending;packet="";recorded=0;flags=0;control=0;receipt=""}
  };
  func has(s:Text,ws:[Text]):Bool{for(w in ws.values())if(Text.contains(s,#text w))return true;false};

  func category(msg:Text):Nat{
    let s=Text.toLower(msg);
    if(has(s,["stable memory","snapshot","install_code","upgrade"]))0
    else if(has(s,["instruction","execution cost","metering"]))1
    else if(has(s,["timer","clock","scheduler"]))2
    else if(has(s,["canister-to-canister","inter-canister","callback","message","response"]))3
    else if(has(s,["heap","cycles","page limit","memory"]))4
    else if(has(s,["query","update","canister","wasm"]))5 else 6
  };
  public func describe(summary:Text,prompt:Text,context:Text):(Text,Bool){
    var best="";var level=0;
    for(l in Text.split(P.cut(summary,26000),#char '\n'))if(Text.startsWith(l,#text "* [")){
      let it=Text.split(l,#text ") ");ignore it.next();
      switch(it.next()){
        case(?part)switch(Text.split(part,#text " ([").next()){
          case(?msg){
            let body=Text.trim(P.cut(msg,138),#predicate(Char.isWhitespace));

            let g=category(body);
            let rank=if(g==6)1 else if(g==category(prompt))2 else if(g==5)3 else 4;
            if(body!="" and "Change: "#body#"."!=prompt and rank > level){level:=rank;best:=body}
          };case null{}
        };case null{}
      }
    };
    if(level==0)best:=if(Text.contains(context,#text "Same execution flags."))"Review persistent state after a code upgrade"
      else "Review memory accounting after a change in execution settings";
    ("Change: "#best#".",level==0)
  };
  public func related(context:Text,other:Text):Text{
    let size=switch(Text.split(context,#char '.').next()){case(?s)s;case _ ""};
    let body=switch(Text.stripStart(other,#text "Change: ")){case(?s)s;case _ other};
    size#". Related: "#P.cut(body,98)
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
  func test(v:[Nat],pos:Nat,s:Nat):?Nat{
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
      if(failed==3 or cost)flags+=2**k
    };?flags
  };

  // The Phase 13 observer already checked these measurements. Recompute
  // the full six-family verdict, including tests outside its two choices.
  public func standard(x:Election):?Nat{
    if(x.receipt.size()==0)return null;
    let a=Text.split(x.packet,#char ',');
    if(a.next()!=?x.old or a.next()!=?x.next)return null;
    ignore a.next();ignore a.next();
    if(a.next()!=?"596200debc4fb15e2a5bccf2e2640f7c0eb19dce4fc6202c8c266cab4f592b00")return null;
    ignore a.next();ignore a.next();
    let s=switch(a.next()){case(?"0")0;case(?"1")1;case(?"2")2;case _ return null};
    let data=Array.tabulate<Nat>(144,func(_){
      switch(a.next()){case(?s)if(s.size()<=15){switch(Nat.fromText(s)){case(?n)if(Nat.toText(n)==s)n else 100_000_000_000_001;case null 100_000_000_000_001}}else 100_000_000_000_001;case null 100_000_000_000_001}
    });
    if(a.next()!=null or Array.any<Nat>(data,func(n){n > 100_000_000_000_000}))return null;

    switch(test(data,0,s),test(data,72,1)){case(?u,?v)?(u+v);case _ null}
  };
  public func order(a:J.Score,b:J.Score,fixed:Bool):[Nat]{
    var ops:[Nat]=[];
    let n=Nat8.toNat;
    let base=[0,1,2,3,4,5];
    for(i in Array.concat([n(a.risk),n(b.risk),n(a.check),n(b.check)],base).values()){
      if(not Array.any<Nat>(ops,func(k){k==i}))ops:=Array.concat(ops,[i])
    };
    let slots=if(fixed)Array.concat(base,[Nat.min(ops[0],ops[1]),Nat.max(ops[0],ops[1])])
      else Array.concat(ops,[ops[1],ops[0]]);
    let pos=2+n(a.stance);
    Array.tabulate<Nat>(9,func(i){if(i==pos)6 else if(i < pos)slots[i] else slots[Nat.sub(i,1)]})
  };
  public func expected(ops:[Nat],shape:Nat):[Nat]{
    var seed=100+shape;var stableValue=seed;var state=0;var ticks=0;
    var trace:[Nat]=[];let m=12*(shape+1);
    for(op in ops.values()){
      if(op==0)stableValue:=seed;
      if(op==2)ticks:=1;
      if(op==5)state:=3*seed+11;
      let digest=[1059030079,2781882743,363909039][shape];
      let result=[stableValue,digest,1,seed+1,m*(m+1)/2,state,0][op];
      trace:=Array.concat(trace,[result,stableValue,state,ticks]);
      seed:=(seed*31+result%997+stableValue+state+ticks)%1000+100
    };trace
  };
  func first(v:[Nat],p:Nat,want:[Nat]):?Nat{
    var i=0;var fail=0;
    while(i < 36){
      for(k in [0,36,72].values()){
        if(v[p+i+k]!=want[i] or v[p+108+i+k]!=v[p+108+i])return null
      };
      if(fail==0 and v[p+108+i]!=want[i])fail:=1+i/4;
      i+=1
    };?fail
  };
  public func finish(x:Row,body:Text,t:Nat64):?Row{
    if(body.size() > 6000 or x.score.at==0 or x.other.at < x.score.at or t < x.other.at)return null;
    let a=Text.split(body,#char ',');
    if(a.next()!=?x.old or a.next()!=?x.next)return null;
    for(_ in [0,1].values())switch(a.next()){case(?h)if(not hex(h))return null;case null return null};
    if(a.next()!=?M.fixture)return null;

    for(s in [x.score,x.other].values()){
      if(s.risk>=6 or s.check>=6 or s.stance>=3)return null;
      for(z in [s.risk,s.check,s.stance].values())if(a.next()!=?Nat8.toText(z))return null
    };
    let data=Array.tabulate<Nat>(432,func(_){
      switch(a.next()){case(?s)if(s.size()<=10){switch(Nat.fromText(s)){case(?n)if(Nat.toText(n)==s)n else 4_294_967_296;case null 4_294_967_296}}else 4_294_967_296;case null 4_294_967_296}
    });
    if(a.next()!=null or Array.any<Nat>(data,func(n){n > 4_294_967_295}))return null;

    func ref(fixed:Bool):[Nat]{expected(order(x.score,x.other,fixed),Nat8.toNat(x.other.stance))};
    switch(first(data,0,ref(false)),first(data,216,ref(true))){
      case(?flags,?control)?{x with packet=body;recorded=t;flags;control};case _ null
    }
  };
  public func risk(base:Nat,flags:Nat):Nat{if(base==0)0 else Nat.min(9999,base+(if(flags==0)0 else 400))};
  func field(s:Text):Text{Nat.toText(s.size())#":"#s};
  public func statement(x:Row):Text{
    let n=Nat64.toText;let u=Nat8.toText;let s=x.score;let b=x.other;
    let fields=[M.fit,M.model,M.source,if(x.example)"example" else "trial",n(x.id),n(x.at),x.old,x.next,
      x.prompt,x.context,x.second,if(x.fallback)"fallback" else "release",n(x.seen),n(s.at),u(s.risk),u(s.check),u(s.stance),u(s.margin),u(s.tokens),u(s.steps),
      n(s.instructions),n(b.at),u(b.risk),u(b.check),u(b.stance),u(b.margin),u(b.tokens),u(b.steps),n(b.instructions),
      x.packet,n(x.recorded),Nat.toText(x.flags),Nat.toText(x.control)];
    "ssgi14.1|"#Text.join(Array.map<Text,Text>(fields,field).values(),"")
  };
}
