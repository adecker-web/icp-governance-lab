import Array "mo:core/Array";
import Certified "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import B "Bandit";
import V "Verifier";
import D "../build/71/Data";
persistent actor Learner {
 let rounds=B.train(D.training,D.truth,true);
 let control=B.train(D.training,D.truth,false);
 let state=B.serialize(D.tag,Array.concat(rounds,control));
 do {Certified.set(Proof.digest(state))};
 public query func checkpoint():async {model:Text;proof:?Blob}{
   {model=state;proof=Certified.getCertificate()}
 };
 public query func rank(batch:[Blob]):async [[Int]]{
   assert batch.size()<=128;
   Array.map<Blob,[Int]>(batch,func(b){B.scores(rounds[D.selected],B.decode(b))})
 };
 public query func verify(batch:[V.Transcript]):async [[Nat]]{
   assert batch.size()<=128;
   Array.map<V.Transcript,[Nat]>(batch,func(row){V.judge(row,D.truth)})
 }
}
