import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Nat64 "mo:core/Nat64";
import Blob "mo:core/Blob";
import Text "mo:core/Text";
import Bool "mo:core/Bool";
module {
  public let finish:Nat64=1806388800;
  public type Input={control:Nat;chance:Nat;guard:Bool;choice:Nat;votes:[Nat]};
  public type Plan={rules:Text;ai:Text;pending:Text;adopt:Text;reject:Text;reason:Text};
  public type Entry={seq:Nat;opened:Nat64;at:Nat64;linked:Nat64;parent:Blob;receipt:Blob;
    id:Nat64;election:Nat64;filed:Nat64;deadline:Nat64;old:Text;next:Text;sourceIndex:Nat;sourceAt:Nat64;
    start:Nat;target:Nat;instructions:Nat64;input:Input;plan:Plan};
  public type Page={opened:Nat64;finish:Nat64;clock:Nat64;lastScan:Nat64;lastCheck:Nat64;scans:Nat;gaps:Nat;failedJobs:Nat;
    count:Nat;cursor:Nat;skipped:Nat;late:Nat;pending:Nat;fit:Text;sources:[Text];issues:[Text];items:[Entry]};
  public type Example={id:Nat64;input:Input};
  public type Sample={id:Nat64;plan:Plan};
  public let blank:Plan={rules="";ai="";pending="";adopt="";reject="";reason=""};
  public let empty:Entry={seq=0;opened=0;at=0;linked=0;parent="";receipt="";id=0;election=0;filed=0;deadline=0;old="";next="";
    sourceIndex=0;sourceAt=0;start=0;target=0;instructions=0;input={control=0;chance=0;choice=0;votes=[];guard=false};plan=blank};

  // Compute both contingent decisions without receiving any voting information.
  public func run(i:Input):?Plan{
    if(i.control==0 or i.control>=10000 or i.chance==0 or i.chance>=10000 or i.choice > 2 or i.votes.size()!=3)return null;
    var yes=0;
    for(v in i.votes.values()){if(v > 2)return null;if(v==0)yes+=1};
    let rules=if(i.control>=400)"Hold" else "Proceed";
    let reason=if(rules=="Hold")"Control risk" else if(i.guard)"Repeat test" else if(i.chance>=400)"Blended risk"
      else if(i.choice==1)"Smaller stage" else if(i.choice==2)"Simulator hold" else if(yes < 2)"Split review" else "Cleared";
    let ai=if(reason=="Cleared")"Proceed" else "Hold";
    ?{rules;ai;reason;pending=if(ai=="Proceed")"Waiting" else ai;adopt=ai;reject=if(ai=="Proceed")"Veto" else ai}
  };
  public func replay(xs:[Example]):[Sample]{
    Array.map<Example,Sample>(xs,func(x){
      let ?plan=run(x.input) else return {id=x.id;plan=blank};
      {id=x.id;plan}
    })
  };
  public func statement(fit:Text,x:Entry):Text{
    let n=Nat.toText;let t=Nat64.toText;let i=x.input;let p=x.plan;
    let before=Text.join(Array.map<Nat8,Text>(Blob.toArray(x.parent),Nat8.toText).values(),",");
    let votes=Text.join(Array.map<Nat,Text>(i.votes,Nat.toText).values(),",");
    Text.join(["ssgi19.1",fit,n(x.seq),t(x.opened),t(x.at),t(x.linked),before,t(x.id),t(x.election),t(x.filed),
      t(x.deadline),x.old,x.next,n(x.sourceIndex),t(x.sourceAt),n(x.start),n(x.target),t(x.instructions),
      n(i.control),n(i.chance),Bool.toText(i.guard),n(i.choice),votes,p.rules,p.ai,p.pending,p.adopt,p.reject,p.reason].values(),"|")
  }
}
