import Array "mo:core/Array";
import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import Base "../dissent110/Learn";
import Paths "../paths80/Paths";
import G "Govern";
import M "Learn";
import D "../build/111/Data";
actor Lab {
 let model=Base.fit(D.lessons,D.archive);
 let head=G.fit(D.pairs);
 let market=G.market(D.burn);
 let state=M.serial(D.rule,model,D.keys,D.rows,head,market);
 do{CD.set(Proof.digest(state))};
 public query func checkpoint():async {wire:Text;proof:?Blob}{{wire=state;proof=CD.getCertificate()}};
 public query func predict(rows:M.Matrix):async M.Matrix{
  assert rows.size()<=32;
  rows.map<M.V,M.V>(func(x){M.predict(model,x)})
 };
 public query func simulate(packets:[M.Matrix]):async [M.Matrix]{
  assert packets.size()<=12;
  packets.map<M.Matrix,M.Matrix>(Paths.run)
 };
 public query func review(h:M.V,tests:[M.Matrix]):async M.Matrix{
  assert tests.size()<=32;
  tests.map<M.Matrix,M.V>(func(b){
   if(b.size() < 5 or b.size() > 37)return [0];
   G.review(head,b[0],h,b.sliceToArray(1,b.size()))
  })
 }
}
