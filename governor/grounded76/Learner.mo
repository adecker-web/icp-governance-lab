import Array "mo:core/Array";
import Certified "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import R "../retrieval75/Rank";
import G "./Guard";
import D "../build/76/Data";
persistent actor Learner {
 let model=R.train(D.rows);
 let state=G.serialize(model);
 do {Certified.set(Proof.digest(state))};
 public query func checkpoint():async {model:Text;proof:?Blob}{
  {model=state;proof=Certified.getCertificate()}
 };
 public query func rank(rows:[R.V]):async [R.V]{
  assert rows.size()<=32;
  Array.map<R.V,R.V>(rows,func(a){R.order(model,a)})
 };
 public query func gate(batch:[G.Evidence]):async R.V{
  assert batch.size()<=128;
  Array.map<G.Evidence,Nat>(batch,G.gate)
 }
}
