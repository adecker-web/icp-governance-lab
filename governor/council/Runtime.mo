import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Nat8 "mo:core/Nat8";
import Char "mo:core/Char";
import Text "mo:core/Text";
import P "../src/Policy";
import U "Pact";
import R "../rapid/Rules";
import M "Bindings";
module {
  public type Input={id:Nat64;at:Nat64;old:Text;next:Text;prompt:Text;context:Text;second:Text;fallback:Bool;example:Bool};
  public type Row=Input and {seen:Nat64;plans:U.Plans;checked:Nat64;packet:Text;recorded:Nat64;flags:Nat;control:Nat;receipt:Blob};
  public type Page={opened:Nat64;finish:Nat64;clock:Nat64;lastScan:Nat64;scans:Nat;gaps:Nat;missed:Nat;count:Nat;
    waiting:Nat;unstamped:Nat;failedJobs:Nat;active:Nat64;lexical:Text;trigram:Text;fit:Text;source:Text;issues:[Text];items:[Row]};

  public type Election={id:Nat64;at:Nat64;old:Text;next:Text;prompt:Text;context:Text;example:Bool;packet:Text;receipt:Blob};
  public type Forecast={id:Nat64;election:Nat64;prior:Nat;chance:Nat};
  public func create(x:Input,seen:Nat64):Row{
    {x with seen;plans=U.empty;checked=0;packet="";recorded=0;flags=0;control=0;receipt=""}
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
  public type Evidence={item:Row;code:[Nat8];left:[Nat];right:[Nat]};
  public func finish(x:Row,body:Text,t:Nat64):?Evidence{
    let p=x.plans;
    if(body.size() > 6000 or p.proposed < x.seen or p.at < p.proposed or p.at==0 or t < p.at)return null;
    let code=U.code(p,x.context);
    if(code.size()!=6)return null;
    let a=Text.split(body,#char ',');
    if(a.next()!=?x.old or a.next()!=?x.next)return null;
    for(_ in [0,1].values())switch(a.next()){case(?h)if(not hex(h))return null;case null return null};
    if(a.next()!=?M.fixture)return null;
    for(z in code.values())if(a.next()!=?Nat8.toText(z))return null;
    let data=Array.tabulate<Nat>(432,func(_){
      switch(a.next()){case(?s)if(s.size()<=10){switch(Nat.fromText(s)){case(?n)if(Nat.toText(n)==s)n else 4_294_967_296;case null 4_294_967_296}}else 4_294_967_296;case null 4_294_967_296}
    });
    if(a.next()!=null or Array.any<Nat>(data,func(n){n > 4_294_967_295}))return null;

    func ref(second:Bool):[Nat]{U.expected(U.order(code,second),Nat8.toNat(code[5]))};
    switch(U.first(data,0,ref(false)),U.first(data,216,ref(true))){
      case(?flags,?control)?{
        item={x with packet=body;recorded=t;flags;control};code;
        left=Array.tabulate<Nat>(216,func(i){data[i]});
        right=Array.tabulate<Nat>(216,func(i){data[216+i]})
      };case _ null
    }
  };
  public func risk(base:Nat,flags:Nat):Nat{if(base==0)0 else Nat.min(9999,base+(if(flags==0)0 else 400))};
  func field(s:Text):Text{Nat.toText(s.size())#":"#s};
  public func statement(x:Row):Text{
    let n=Nat64.toText;let p=x.plans;
    func v(a:[Nat8]):Text{Text.join(Array.map<Nat8,Text>(a,Nat8.toText).values(),",")};
    let fields=[M.fit,M.lexical,M.trigram,M.source,if(x.example)"example" else "trial",n(x.id),n(x.at),x.old,x.next,
      x.prompt,x.context,x.second,if(x.fallback)"fallback" else "release",n(x.seen),n(p.proposed),v(p.word),v(p.gram),
      n(p.at),v(p.byWord),v(p.byGram),x.packet,n(x.recorded),Nat.toText(x.flags),Nat.toText(x.control),n(x.checked)];
    "ssgi16.1|"#Text.join(Array.map<Text,Text>(fields,field).values(),"")
  };
}
