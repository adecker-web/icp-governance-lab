import Array "mo:core/Array";
import Certified "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import N "./Network";
import C "./Check";
import D "../build/73/Data";
persistent actor Learner {
 let model=N.fit(D.training);
 let state=N.serialize(D.tag,model);
 do {Certified.set(Proof.digest(state))};
 public query func checkpoint():async {model:Text;proof:?Blob}{
  {model=state;proof=Certified.getCertificate()}
 };
 public query func classify(batch:[N.V]):async [Nat]{
  assert batch.size()<=128;
  Array.map<N.V,Nat>(batch,func(x){N.classify(model,x)})
 };
 public query func identify(batch:[N.V]):async [Nat]{
  assert batch.size()<=128;
  Array.map<N.V,Nat>(batch,func(x){N.learn(x)})
 };
 public query func verify(batch:[C.Query]):async [[Nat]]{
  assert batch.size()<=48;
  Array.map<C.Query,[Nat]>(batch,C.verify)
 }
}
