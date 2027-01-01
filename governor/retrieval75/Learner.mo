import Array "mo:core/Array";
import Certified "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import R "./Rank";
import D "../build/75/Data";
persistent actor Learner {
 let model=R.train(D.rows);
 let state=R.serialize(D.tag,model);
 do {Certified.set(Proof.digest(state))};
 public query func checkpoint():async {model:Text;proof:?Blob}{
  {model=state;proof=Certified.getCertificate()}
 };
 public query func rank(rows:[R.V]):async [R.V]{
  assert rows.size()<=32;
  Array.map<R.V,R.V>(rows,func(a){R.order(model,a)})
 };
 public query func gate(batch:[(R.V,Bool)]):async R.V{
  assert batch.size()<=128;
  Array.map<(R.V,Bool),Nat>(batch,func((v,r)){R.gate(v,r)})
 }
}
