import Array "mo:core/Array";
import Certified "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import L "./Logic";
import D "../build/72/Data";
persistent actor Interpreter {
 let model=L.fit(D.training);
 let state=L.serialize(D.tag,model);
 do {Certified.set(Proof.digest(state))};
 public query func checkpoint():async {model:Text;proof:?Blob}{
  {model=state;proof=Certified.getCertificate()}
 };
 public query func classify(batch:[Blob]):async [Nat]{
  assert batch.size()<=96;
  Array.map<Blob,Nat>(batch,func(s){L.classify(model,s)})
 };
 public query func verify(batch:[L.Query]):async [[Nat]]{
  assert batch.size()<=64;
  Array.map<L.Query,[Nat]>(batch,func(q){L.verify(q,model)})
 }
}
