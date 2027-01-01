import Array "mo:core/Array";
import Certified "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import M "./Model";
import D "../build/77/Data";
persistent actor Learner {
 let model=M.train(D.rows);
 let state=M.serialize(D.tag,model);
 do {Certified.set(Proof.digest(state))};
 public query func checkpoint():async {model:Text;proof:?Blob}{
  {model=state;proof=Certified.getCertificate()}
 };
 public query func simulate(rows:[M.V]):async [M.V]{
  assert rows.size()<=32; Array.map<M.V,M.V>(rows,M.simulate)
 };
 public query func forecast(rows:[M.V]):async [M.V]{
  assert rows.size()<=32; Array.map<M.V,M.V>(rows,func(x){M.forecast(model,x)})
 };
 public query func gate(batch:[M.Probe]):async M.V{
  assert batch.size()<=128; Array.map<M.Probe,Nat>(batch,M.gate)
 }
}
