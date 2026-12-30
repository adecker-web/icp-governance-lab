import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Nat64 "mo:core/Nat64";
import Blob "mo:core/Blob";
import Text "mo:core/Text";
import Bool "mo:core/Bool";
module {
  public let finish:Nat64=1806388800;
  public let weights:[Nat]=[8,24,72];
  public let rates:[Nat]=[25,50,75];
  public type Input={start:Nat;target:Nat;risks:[Nat];guard:Bool};
  public type Plan={chance:Nat;choice:Nat;initial:[Nat];allowed:[Bool];paths:[Nat];mass:[Nat];exposure:[Nat];delay:[Nat];
    costs:[Nat];votes:[Nat];worst:[Nat];trials:[Nat]};
  public type Entry={seq:Nat;opened:Nat64;at:Nat64;linked:Nat64;parent:Blob;receipt:Blob;
    id:Nat64;election:Nat64;filed:Nat64;deadline:Nat64;old:Text;next:Text;sourceIndex:Nat;sourceAt:Nat64;
    registry:Nat64;readAt:Nat64;input:Input;plan:Plan};
  public type Page={opened:Nat64;finish:Nat64;clock:Nat64;lastScan:Nat64;lastCheck:Nat64;scans:Nat;gaps:Nat;failedJobs:Nat;
    count:Nat;cursor:Nat;skipped:Nat;late:Nat;pending:Nat;fit:Text;sources:[Text];issues:[Text];items:[Entry]};
  public type Example={id:Nat64;input:Input};
  public type Sample={id:Nat64;plan:Plan};
  public let blank:Plan={chance=0;choice=0;initial=[];allowed=[];paths=[];mass=[];exposure=[];delay=[];costs=[];votes=[];worst=[];trials=[]};
  public let empty:Entry={seq=0;opened=0;at=0;linked=0;parent="";receipt="";id=0;election=0;filed=0;deadline=0;old="";next="";
    sourceIndex=0;sourceAt=0;registry=0;readAt=0;input={start=0;target=0;risks=[];guard=false};plan=blank};

  public func valid(x:Input,w:Nat,r:Nat):Bool{
    x.target<=10000 and x.start < x.target and x.risks.size()==3 and
    Array.all<Nat>(x.risks,func(k){k > 0 and k < 10000}) and
    (w==8 or w==24 or w==72) and (r==25 or r==50 or r==75)
  };
  // Lower loss wins. Exact ties favor less added exposure.
  func best(v:[Nat],allowed:[Bool]):Nat{
    var k=2;
    for(i in [0,1,2].values())if(allowed[i] and v[i]<=v[k])k:=i;
    k
  };
  func solve(x:Input,w:Nat,r:Nat):Plan{
    let d=Nat.sub(x.target,x.start);
    let first=[d,d/2,0];
    let allowed=[not x.guard,d>=2,true];
    let initial=Array.map<Nat,Nat>(first,func(z){x.start+z});
    let risks=x.risks;
    let chance=Nat.max(if(x.guard)400 else 1,(risks[0]+risks[1]+risks[2]+1)/3);
    // Rows are actions. Columns give added exposure if the signal arrives
    // early or late, then delivery delay if clear or falsely flagged.
    let paths=Array.tabulate<Nat>(12,func(i){
      let j=i/4;let a=first[j];let b=Nat.sub(d,a);
      if(j==2){if(i%4 < 2)0 else d*168}
      else switch(i%4){case 0 a*24;case 1 (a*24+d*48);case 2 (b*24);case _ (b*48)}
    });
    // Each governor's four branch weights sum to one million.
    let mass=Array.tabulate<Nat>(12,func(i){
      let p=risks[i/4];let q=Nat.sub(10000,p);
      switch(i%4){case 0 (p*r);case 1 (p*Nat.sub(100,r));case 2 (q*98);case _ (q*2)}
    });
    func expected(i:Nat,k:Nat):Nat{
      let m=i/3*4+k;let a=i%3*4+k;
      mass[m]*paths[a]+mass[m+1]*paths[a+1]
    };
    let exposure=Array.tabulate<Nat>(9,func(i){expected(i,0)});
    let delay=Array.tabulate<Nat>(9,func(i){expected(i,2)});
    let costs=Array.tabulate<Nat>(9,func(i){w*exposure[i]+delay[i]});
    let votes=Array.tabulate<Nat>(3,func(g){best([costs[3*g],costs[3*g+1],costs[3*g+2]],allowed)});
    let worst=Array.tabulate<Nat>(3,func(a){
      var value=0;
      if(allowed[a])for(g in [0,1,2].values()){
        value:=Nat.max(value,Nat.sub(costs[3*g+a],costs[3*g+votes[g]]))
      };value
    });
    {chance;choice=best(worst,allowed);initial;allowed;paths;mass;exposure;delay;costs;votes;worst;trials=[]}
  };
  public func run(x:Input,w:Nat,r:Nat):?Plan{
    if(not valid(x,w,r))return null;
    let plan=solve(x,w,r);
    let trials=Array.tabulate<Nat>(9,func(i){solve(x,weights[i/3],rates[i%3]).choice});
    ?{plan with trials}
  };
  public func replay(xs:[Example]):[Sample]{
    Array.map<Example,Sample>(xs,func(x){
      let ?plan=run(x.input,24,75) else return {id=x.id;plan=blank};
      {id=x.id;plan}
    })
  };
  func csv(v:[Nat]):Text{Text.join(Array.map<Nat,Text>(v,Nat.toText).values(),",")};
  public func statement(fit:Text,x:Entry):Text{
    let n=Nat.toText;let t=Nat64.toText;let i=x.input;let p=x.plan;
    let before=Text.join(Array.map<Nat8,Text>(Blob.toArray(x.parent),Nat8.toText).values(),",");
    let allowed=Text.join(Array.map<Bool,Text>(p.allowed,Bool.toText).values(),",");
    Text.join(["ssgi18.1",fit,n(x.seq),t(x.opened),t(x.at),t(x.linked),before,t(x.id),t(x.election),t(x.filed),
      t(x.deadline),x.old,x.next,n(x.sourceIndex),t(x.sourceAt),t(x.registry),t(x.readAt),n(i.start),n(i.target),
      csv(i.risks),Bool.toText(i.guard),n(p.chance),n(p.choice),csv(p.initial),allowed,csv(p.paths),csv(p.mass),
      csv(p.exposure),csv(p.delay),csv(p.costs),csv(p.votes),csv(p.worst),csv(p.trials)].values(),"|")
  }
}
