import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Nat64 "mo:core/Nat64";
import Blob "mo:core/Blob";
import Text "mo:core/Text";
import Bool "mo:core/Bool";
import Proof "Receipt";
import M "Decision";

module {
  func nums(a:[Nat]):Text{Text.join(Array.map<Nat,Text>(a,Nat.toText).values(),",")};
  func bytes(b:Blob):Text{Text.join(Array.map<Nat8,Text>(Blob.toArray(b),Nat8.toText).values(),",")};
  func action(fit:Text,x:M.Entry):Text{
    let n=Nat.toText;let t=Nat64.toText;let i=x.input;
    Text.join(["ssgi20.1",fit,"increase",t(x.id),t(x.election),t(x.filed),t(x.deadline),x.old,x.next,
       t(x.registry),n(x.sourceIndex),t(x.sourceAt),n(i.start),n(i.target),n(i.control),Bool.toText(i.guard),
       nums(i.risks),nums(i.tests)].values(),"|")
  };
  public func seal(fit:Text,x:M.Entry,seed:Blob,p:M.Plan):[Blob]{
    let prefix=action(fit,x)#"|"#bytes(seed)#"|";
    Array.tabulate<Blob>(7,func(i){
      Proof.digest(prefix#Nat.toText(i)#"|"#Nat.toText(p.members[i])#"|"#Bool.toText(p.votes[i]))
    })
  };
  public func statement(fit:Text,x:M.Entry):Text{
    let n=Nat.toText;let t=Nat64.toText;let p=x.plan;
    let seals=Text.join(Array.map<Blob,Text>(x.seals,bytes).values(),"/");
    let votes=Text.join(Array.map<Bool,Text>(p.votes,Bool.toText).values(),",");
    Text.join([action(fit,x),n(x.seq),n(x.kind),t(x.opened),t(x.at),t(x.linked),bytes(x.parent),t(x.instructions),
      seals,bytes(x.seed),n(x.commit),t(x.decision),nums(p.members),votes,n(p.approvals),n(p.families),
      n(p.support),Bool.toText(p.independent),p.reason,p.call,p.strict].values(),"|")
  }
}
