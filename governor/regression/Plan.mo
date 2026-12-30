import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Nat8 "mo:core/Nat8";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Blob "mo:core/Blob";
import R "../rapid/Rules";
import J "../rapid/Journal";
import M "Bindings";
module {
  public type Limit={digest:Blob;caps:[Nat];at:Nat64};
  public type Stage={id:Nat64;example:Bool;filed:Nat64;deadline:Nat64;requested:R.Pair;
    previous:Limit;candidate:Limit;prompt:Text;context:Text;reverse:Nat;rules:Nat;chance:Nat;score:J.Score;reason:Text};
  public type Row={id:Nat64;example:Bool;filed:Nat64;deadline:Nat64;requested:R.Pair;seen:Nat64;
    previous:Limit;candidate:Limit;prompt:Text;context:Text;base:Nat;rules:Nat;prior:Nat;issued:Nat64;
    score:J.Score;tests:Blob;chance:Nat;action:Text;receipt:Blob;forced:Bool;ref:Nat64};
  public type Page={opened:Nat64;finish:Nat64;clock:Nat64;lastScan:Nat64;scans:Nat;gaps:Nat;missed:Nat;
    count:Nat;waiting:Nat;unstamped:Nat;failedJobs:Nat;backlog:Bool;active:Nat64;model:Text;fit:Text;source:Text;
    issues:[Text];items:[Row]};
  let n=Nat64.toText;let u=Nat8.toText;let t=Nat.toText;
  public func valid(a:[Nat]):Bool{
    a.size()==6 and a[1] > 0 and a[3] > 0 and a[5] > 0 and Array.all<Nat>(a,func(z){z<=4294967295})
  };
  public func input(x:Stage,seen:Nat64):Row{
    let context=(if(x.score.stance==1 and x.score.margin>=20)"Investigate. " else "Routine. ")#x.context;
    let ref:Nat64=if(not x.example and Text.contains(Text.toLower(x.prompt),#text "export"))144987 else 0;
    {id=x.id;example=x.example;filed=x.filed;deadline=x.deadline;requested=x.requested;seen;
     previous=x.previous;candidate=x.candidate;prompt=x.prompt;context;base=x.reverse;rules=x.rules;prior=x.chance;issued=x.score.at;
     score=J.pending;tests="";chance=0;action="Pending";receipt="";forced=false;ref}
  };
  public func select(x:Row,s:J.Score):(Nat,Nat,Bool){
    let k=Nat8.toNat(s.risk);let l=Nat8.toNat(s.check);
    let second=if(k==l){(k+1)%6} else l;
    let a=x.previous.caps;let b=x.candidate.caps;
    func tightened(i:Nat):Bool{b[i] > 0 and (a[i] > b[i] or (i==4 and a[i]==0))};
    if(not tightened(k) and not tightened(second)){
      for(i in b.keys())if(tightened(i))return (k,i,true)
    };
    (k,second,false)
  };
  public func request(x:Row,s:J.Score):Blob{
    let (k,l,_)=select(x,s);
    let all=Array.concat(x.previous.caps,x.candidate.caps);
    Blob.fromArray(Array.tabulate<Nat8>(51,func(i){
      if(i==0)Nat8.fromNat(k) else if(i==1)Nat8.fromNat(l) else if(i==2)s.stance
      else{let j=Nat.sub(i,3);Nat8.fromNat(all[j/4]/(256**(j%4))%256)}
    }))
  };
  public func finish(x:Row,s:J.Score,tests:Blob):Row{
    let (k,l,forced)=select(x,s);
    if(tests.size()!=66)return x;
    var i=0;var fault=false;
    while(i < 66){
      if(Nat8.toNat(tests[i])!=(if(i < 33)k else l) or tests[i+5] > 6 or tests[i+6] > 6)return x;
      if(tests[i+5]==0 and tests[i+6]!=0)fault:=true;
      i+=11
    };
    let action=if(fault)"Regression" else if(x.rules > x.base)"Corroborated" else if(x.prior > x.base)"Watch" else "Routine";
    let chance=if(fault and x.rules==x.base)Nat.min(9999,Nat.max(x.prior,x.base+400))
      else if(action=="Watch")x.base else x.prior;
    {x with score=s;tests;chance;action;forced}
  };
  func field(s:Text):Text{t(s.size())#":"#s};
  func bytes(x:Blob):Text{Text.join(Array.map<Nat8,Text>(Blob.toArray(x),u).values(),",")};
  func limit(x:Limit):Text{n(x.at)#":"#Text.join(Array.map<Nat,Text>(x.caps,t).values(),",")#":"#bytes(x.digest)};
  public func statement(x:Row):Text{
    let s=x.score;
    let fields=[M.fit,M.model,M.source,if(x.example)"example" else "trial",n(x.id),n(x.filed),n(x.deadline),n(x.seen),
      x.requested.old,x.requested.next,t(x.requested.bp),limit(x.previous),limit(x.candidate),x.prompt,x.context,
      t(x.base),t(x.rules),t(x.prior),n(x.issued),t(x.chance),x.action,n(s.at),u(s.risk),u(s.check),u(s.stance),
      u(s.margin),u(s.tokens),u(s.steps),n(s.instructions),bytes(x.tests),if(x.forced)"1" else "0",n(x.ref)];
    "ssgi12.1|"#Text.join(Array.map<Text,Text>(fields,field).values(),"")
  }
}
