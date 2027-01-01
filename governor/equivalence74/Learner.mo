import Array "mo:core/Array";
import Certified "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import N "./Network";
import C "./Check";
import D "../build/74/Data";
persistent actor Learner {
 let model=N.train(D.training,D.width,D.count);
 let state=N.serialize(D.tag,model);
 do {Certified.set(Proof.digest(state))};
 public query func checkpoint():async {model:Text;proof:?Blob}{
  {model=state;proof=Certified.getCertificate()}
 };
 public query func classify(batch:[N.V]):async N.V{
  N.classify(model,batch,D.width,D.count)
 };
 public query func replay(batch:[C.Request]):async [N.V]{
  assert batch.size()<=48;
  Array.map<C.Request,N.V>(batch,func(q){C.resolve(D.cases,q)})
 }
}
