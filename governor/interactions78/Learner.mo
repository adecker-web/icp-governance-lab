import Array "mo:core/Array";
import Certified "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import O "./Order";
import D "../build/78/Data";
persistent actor Learner {
 let counts=O.train(D.rows);
 let state=O.serialize(D.tag,counts);
 do {Certified.set(Proof.digest(state))};
 public query func checkpoint():async {model:Text;proof:?Blob}{
  {model=state;proof=Certified.getCertificate()}
 };
 public query func explore(batch:[O.Bundle]):async [[O.V]]{
  assert batch.size()<=32;
  var wide=0;
  for(b in batch.values())if(b.size() > 2)wide+=1;
  assert wide <= 4;
  Array.map<O.Bundle,[O.V]>(batch,O.explore)
 };
 public query func forecast(rows:[O.V]):async [O.V]{
  assert rows.size()<=64;
  Array.map<O.V,O.V>(rows,func(x){O.forecast(counts,x)})
 };
 public query func gate(batch:[O.Probe]):async O.V{
  assert batch.size()<=128; Array.map<O.Probe,Nat>(batch,O.gate)
 }
}
