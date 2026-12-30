// Each canister contains only its own fitted operation examples. No mutable state,
// outgoing requests, execution of release text, or access to rollout outcomes.
import Model "Model";
import C "Classifier";
import P "Pact";
import Nat8 "mo:core/Nat8";
persistent actor Governor {
  public query func propose(x:Text,y:Text):async [Nat8]{C.propose(Model.data,x,y)};
  public query func review(x:Text,y:Text,peer:[Nat8]):async [Nat8]{
    if(peer.size()!=12)return [];
    P.review(C.propose(Model.data,x,y),peer)
  };
  // Read the other governor's trace from scratch, without the claimed verdict.
  public query func audit(c:[Nat8],trace:[Nat]):async ?Nat{
    if(c.size()!=6 or c[0]!=16 or c[5]>=3 or c[1]==c[3] or trace.size()!=216)return null;
    for(i in [1,2,3,4].values())if(c[i]>=6)return null;
    for(n in trace.values())if(n > 4_294_967_295)return null;
    P.first(trace,0,P.expected(P.order(c,Model.data.lexical),Nat8.toNat(c[5])))
  }
}
