import Array "mo:core/Array";
import Nat "mo:core/Nat";
import T "Trained";

module {
  public let finish:Nat64=1806388800;
  public let settle:Nat64=1806993600;
  public type Input={start:Nat;target:Nat;control:Nat;guard:Bool;risks:[Nat];tests:[Nat]};
  public type Seat={model:Nat;family:Nat;operator:Nat;owner:Nat;host:Nat;yes:Bool};
  public type Result={approvals:Nat;families:Nat;support:Nat;independent:Bool;reason:Text;call:Text;strict:Text};
  public type Plan=Result and {members:[Nat];votes:[Bool]};
  public type Example={id:Nat64;input:Input;omit:Nat};
  public type Sample={id:Nat64;plan:Plan};
  public type Entry={seq:Nat;kind:Nat;opened:Nat64;at:Nat64;linked:Nat64;parent:Blob;receipt:Blob;
    id:Nat64;election:Nat64;filed:Nat64;deadline:Nat64;old:Text;next:Text;registry:Nat64;
    sourceIndex:Nat;sourceAt:Nat64;instructions:Nat64;input:Input;seals:[Blob];seed:Blob;
    commit:Nat;decision:Nat64;plan:Plan};
  public type Page={opened:Nat64;finish:Nat64;settle:Nat64;clock:Nat64;lastScan:Nat64;lastCheck:Nat64;scans:Nat;gaps:Nat;failedJobs:Nat;
    count:Nat;cursor:Nat;skipped:Nat;late:Nat;pending:Nat;hidden:Nat;fit:Text;sources:[Text];issues:[Text];items:[Entry]};
  public let blank:Plan={members=[];votes=[];approvals=0;families=0;support=0;independent=false;reason="";call="";strict=""};
  public let empty:Entry={seq=0;kind=0;opened=0;at=0;linked=0;parent="";receipt="";id=0;election=0;filed=0;deadline=0;old="";next="";
    sourceIndex=0;sourceAt=0;registry=0;instructions=0;input={start=0;target=0;control=0;guard=false;risks=[];tests=[]};
    seals=[];seed="";commit=0;decision=0;plan=blank};

  func tally(a:[Nat],n:Nat):Nat{
    var k=0;for(x in a.values())if(x==n)k+=1;k
  };
  func distinct(a:[Nat]):Nat{
    var seen:[Nat]=[];
    for(x in a.values())if(tally(seen,x)==0)seen:=Array.concat(seen,[x]);
    seen.size()
  };
  func cap(a:[Nat]):Bool{
    for(k in a.values())if(tally(a,k) > 2)return false;
    true
  };
  // assess is also exposed as a hypothetical query. No external caller can
  // supply seat metadata or credentials to a recorded research round.
  public func assess(seats:[Seat],check:Nat,attested:Bool):?Result{
    if(seats.size()!=7 or check > 2)return null;
    for(s in seats.values())if(s.operator==0 or s.owner==0 or s.model==0 or s.family==0 or s.host==0)return null;
    let yes=Array.filter<Seat>(seats,func(s){s.yes});
    let groups=Array.map<Seat,Nat>(seats,func(s){s.family});
    let families=distinct(groups);
    let support=distinct(Array.map<Seat,Nat>(yes,func(s){s.family}));
    let diverse=distinct(Array.map<Seat,Nat>(seats,func(s){s.model}))==7 and families>=4 and cap(groups);
    let independent=distinct(Array.map<Seat,Nat>(seats,func(s){s.operator}))==7 and
      cap(Array.map<Seat,Nat>(seats,func(s){s.owner})) and cap(Array.map<Seat,Nat>(seats,func(s){s.host}));
    let reason=if(check==2)"Missing evidence" else if(check==1)"Safety stop" else if(not diverse)"Invalid roster"
      else if(yes.size() < 5)"Too few approvals" else if(support < 3)"Too few approving families" else "Threshold met";
    let call=if(reason=="Threshold met")"Proceed" else "Hold";
    let strict=if(check!=0)"Hold" else if(not diverse or not independent or not attested)"Defer" else call;
    ?{approvals=yes.size();families;support;independent;reason;call;strict}
  };
  func bit(b:Bool):Nat{if(b)1 else 0};
  public func valid(i:Input):Bool{
    i.risks.size()==4 and i.tests.size()==5 and i.start < i.target and i.target<=10000 and i.control > 0 and i.control < 10000 and
    Array.all<Nat>(i.risks,func(p){p > 0 and p < 10000}) and Array.all<Nat>(i.tests,func(t){t<=2})
  };
  func features(i:Input):[Nat]{
    let r=i.risks;
    let spread=Nat.sub(Nat.max(r[0],Nat.max(r[1],r[2])),Nat.min(r[0],Nat.min(r[1],r[2])));
    [bit(r[0]>=400),bit(r[1]>=400),bit(r[2]>=400),bit(r[3]>=400),bit(spread>=200),
      bit(i.target>=i.start+2500),bit(i.start==0),bit(i.control>=275)]
  };
  // The frozen model table contains selected fields followed by fitted
  // parameters. A reviewer never receives the votes of any other seat.
  public func warning(k:Nat,v:[Nat]):Nat{
    if(k < 2)return v[k];
    let m=T.models[k];
    let b=Array.tabulate<Nat>(4,func(j){v[m[j]]});
    if(k < 4){
      let side=b[m[4]];return m[7+side*2+b[m[5+side]]]
    };
    if(k < 6){
      func score(i:Nat,j:Nat):Nat{
        var p=m[i];
        for(z in b.keys()){
          let count=m[i+1+z];
          p*=if(b[z]==1)count else Nat.sub(m[i]+2,count)
        };
        p*(m[j]+2)**4
      };
      return bit(score(9,4)>=score(4,9))
    };
    // Traverse increasing Hamming distance, then training example number.
    var used=0;var holds=0;var d=0;
    while(d<=4){
      var j=4;
      while(j < m.size()){
        var num=m[j];var distance=0;
        for(val in b.values()){if(num%2!=val)distance+=1;num/=2};
        if(distance==d){
          used+=1;holds+=m[j+1];
          if(used==3)return bit(holds>=2)
        };j+=2
      };d+=1
    };1
  };
  public func run(i:Input,omit:Nat):?Plan{
    if(not valid(i) or omit>=8)return null;
    let v=features(i);
    let members=Array.tabulate<Nat>(7,func(j){if(j < omit)j else j+1});
    let seats=Array.map<Nat,Seat>(members,func(k){
      {model=k+1;family=k/2+1;operator=1;owner=1;host=1;yes=warning(k,v)==0}
    });
    let check=if(tally(i.tests,2) > 0)2 else if(tally(i.tests,1) > 0 or i.guard or i.control>=400)1 else 0;
    let ?a=assess(seats,check,false) else return null;
    ?{a with members;votes=Array.map<Seat,Bool>(seats,func(s){s.yes})}
  };
  public func replay(xs:[Example]):[Sample]{
    Array.map<Example,Sample>(xs,func(x){
      let ?plan=run(x.input,x.omit) else return {id=x.id;plan=blank};
      {id=x.id;plan}
    })
  }
}
