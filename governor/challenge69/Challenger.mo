import Array "mo:core/Array";
import Certified "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import Review "Review";
import Examples "../build/69/Features";
persistent actor Challenger {
  let weights=Review.learn(Examples.pairs);
  let model=Review.serialize(Examples.tag,weights);
  do{Certified.set(Proof.digest(model))};
  public query func checkpoint():async {model:Text;proof:?Blob}{
    {model;proof=Certified.getCertificate()}
  };
  public query func challenge(batch:[Review.Entry]):async [[Int]]{
    assert batch.size()<=128;
    Array.map<Review.Entry,[Int]>(batch,func(row){Review.decide(weights,row)})
  };
}
