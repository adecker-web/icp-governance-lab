import Array "mo:core/Array";
import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import D "../build/113/Data";
import M "Learn";
actor Lab {
 let model=M.fit(D.lessons);
 let results=Array.tabulate<M.V>(D.keys.size(),func(i){M.review(model,D.x[i],D.flags[i],D.tags[i])});
 // On upgrade rebind certified data to the current source digest. The fitted
 // centroids and all eight decisions are byte-identical for this revision.
 var state:Text="";
 do{
  state:=M.serial(D.seal,model,D.keys,results);
  CD.set(Proof.digest(state))
 };
 public query func checkpoint():async {wire:Text;proof:?Blob}{{wire=state;proof=CD.getCertificate()}};
 public query func review(i:Nat):async M.V{if(i>=results.size()) { [] } else results[i]};
 public query func distances(x:M.V):async M.V{M.distances(model,x)};
 public query func breakEven(x:M.V):async M.V{M.breakEven(x)}
}
