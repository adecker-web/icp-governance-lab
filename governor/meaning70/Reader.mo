import Array "mo:core/Array";
import Certified "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import M "Meaning";
import Data "../build/70/Source";
persistent actor Reader {
  let weights=M.learn(Data.count,Data.samples);
  let model=M.serialize(Data.tag,weights);
  do {Certified.set(Proof.digest(model))};
  public query func checkpoint():async {model:Text;proof:?Blob}{
    {model;proof=Certified.getCertificate()}
  };
  public query func review(batch:[M.Input]):async [[Nat]]{
    assert batch.size()<=128;
    Array.map<M.Input,[Nat]>(batch,func(row){M.decide(row,weights,Data.book)})
  };
}
